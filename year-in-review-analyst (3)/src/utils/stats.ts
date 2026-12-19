import type { YearRecord } from '../types';

export interface MonthlyBucket {
  monthIndex: number;
  label: string;
  count: number;
  avgEnergy: number | null;
  positive: number;
  challenging: number;
  mixed: number;
  neutral: number;
}

export interface CategoryBucket {
  category: string;
  count: number;
  share: number;
  avgEnergy: number | null;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeWorkspaceStats(records: YearRecord[]) {
  const included = records.filter((r) => !r.excluded);
  const sensitiveCount = included.filter((r) => r.sensitive).length;
  const energyValues = included
    .map((r) => r.energy)
    .filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 5);

  const avgEnergy = energyValues.length
    ? Number((energyValues.reduce((sum, v) => sum + v, 0) / energyValues.length).toFixed(1))
    : null;

  const monthly: MonthlyBucket[] = MONTH_LABELS.map((label, monthIndex) => ({
    monthIndex,
    label,
    count: 0,
    avgEnergy: null,
    positive: 0,
    challenging: 0,
    mixed: 0,
    neutral: 0,
  }));

  const monthlyEnergySums = new Array<number>(12).fill(0);
  const monthlyEnergyCounts = new Array<number>(12).fill(0);

  const categoryMap = new Map<string, { count: number; energySum: number; energyCount: number }>();
  const toneCounts = { positive: 0, mixed: 0, challenging: 0, neutral: 0 };
  const quarterSet = new Set<number>();

  for (const r of included) {
    const toneKey = r.tone in toneCounts ? r.tone : 'neutral';
    toneCounts[toneKey] += 1;

    const monthMatch = r.date?.match(/^\d{4}-(\d{2})/);
    const mIdx = monthMatch ? Math.min(11, Math.max(0, Number(monthMatch[1]) - 1)) : -1;
    if (mIdx >= 0) {
      monthly[mIdx].count += 1;
      monthly[mIdx][toneKey] += 1;
      quarterSet.add(Math.floor(mIdx / 3) + 1);
      if (typeof r.energy === 'number' && r.energy >= 1 && r.energy <= 5) {
        monthlyEnergySums[mIdx] += r.energy;
        monthlyEnergyCounts[mIdx] += 1;
      }
    }

    const cat = r.category || 'Other';
    const existing = categoryMap.get(cat) || { count: 0, energySum: 0, energyCount: 0 };
    existing.count += 1;
    if (typeof r.energy === 'number' && r.energy >= 1 && r.energy <= 5) {
      existing.energySum += r.energy;
      existing.energyCount += 1;
    }
    categoryMap.set(cat, existing);
  }

  for (let i = 0; i < 12; i++) {
    if (monthlyEnergyCounts[i] > 0) {
      monthly[i].avgEnergy = Number((monthlyEnergySums[i] / monthlyEnergyCounts[i]).toFixed(1));
    }
  }

  const categories: CategoryBucket[] = Array.from(categoryMap.entries())
    .map(([category, v]) => ({
      category,
      count: v.count,
      share: included.length ? Math.round((v.count / included.length) * 100) : 0,
      avgEnergy: v.energyCount ? Number((v.energySum / v.energyCount).toFixed(1)) : null,
    }))
    .sort((a, b) => b.count - a.count);

  const missingMonths = monthly.filter((m) => m.count === 0).map((m) => m.label);

  return {
    totalCount: records.length,
    includedCount: included.length,
    excludedCount: records.length - included.length,
    sensitiveCount,
    activeQuarters: quarterSet.size,
    avgEnergy,
    toneCounts,
    monthly,
    categories,
    missingMonths,
  };
}
