import { useState } from 'react';
import type { CategoryBucket, MonthlyBucket } from '../utils/stats';

interface EvidenceChartsProps {
  monthly: MonthlyBucket[];
  categories: CategoryBucket[];
  missingMonths: string[];
  compact?: boolean;
}

export function EvidenceCharts({ monthly, categories, missingMonths, compact = false }: EvidenceChartsProps) {
  const [hoveredMonth, setHoveredMonth] = useState<MonthlyBucket | null>(null);
  const maxCount = Math.max(1, ...monthly.map((m) => m.count));

  const energyPoints = monthly
    .map((m, idx) => ({ idx, label: m.label, val: m.avgEnergy }))
    .filter((p): p is { idx: number; label: string; val: number } => p.val !== null);

  const chartWidth = 520;
  const chartHeight = compact ? 110 : 140;
  const padX = 24;
  const padY = 18;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padY * 2;

  const toX = (idx: number) => padX + (idx / 11) * innerW;
  const toY = (val: number) => padY + ((5 - val) / 4) * innerH;

  const linePath = energyPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.idx).toFixed(1)} ${toY(p.val).toFixed(1)}`)
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Monthly Cadence & Energy */}
      <div className={compact ? 'lg:col-span-7' : 'lg:col-span-7'}>
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Monthly Record Cadence
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
            {hoveredMonth
              ? `${hoveredMonth.label}: ${hoveredMonth.count} ${hoveredMonth.count === 1 ? 'entry' : 'entries'}${hoveredMonth.avgEnergy !== null ? ` · energy ${hoveredMonth.avgEnergy}/5` : ''}`
              : missingMonths.length > 0
                ? `No entries in ${missingMonths.slice(0, 3).join(', ')}${missingMonths.length > 3 ? ` +${missingMonths.length - 3}` : ''}`
                : 'All 12 months recorded'}
          </span>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5">
          <div className="grid grid-cols-12 gap-2 items-end h-28">
            {monthly.map((m) => {
              const barHeightPct = m.count > 0 ? Math.max(18, (m.count / maxCount) * 100) : 0;
              const posPct = m.count ? (m.positive / m.count) * 100 : 0;
              const mixPct = m.count ? ((m.mixed + m.neutral) / m.count) * 100 : 0;
              const chalPct = m.count ? (m.challenging / m.count) * 100 : 0;
              const isHovered = hoveredMonth?.monthIndex === m.monthIndex;

              return (
                <button
                  key={m.label}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(m)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  onFocus={() => setHoveredMonth(m)}
                  onBlur={() => setHoveredMonth(null)}
                  aria-label={`${m.label}: ${m.count} records`}
                  className="flex flex-col items-center justify-end h-full gap-1.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
                >
                  <div className="w-full flex flex-col justify-end flex-1 max-w-[28px]">
                    {m.count > 0 ? (
                      <div
                        className={`w-full rounded-sm overflow-hidden flex flex-col-reverse transition-opacity ${
                          isHovered ? 'opacity-100' : 'opacity-85 group-hover:opacity-100'
                        }`}
                        style={{ height: `${barHeightPct}%` }}
                      >
                        {posPct > 0 && (
                          <div className="w-full bg-indigo-600 dark:bg-indigo-400" style={{ height: `${posPct}%` }} />
                        )}
                        {mixPct > 0 && (
                          <div className="w-full bg-slate-400 dark:bg-slate-500" style={{ height: `${mixPct}%` }} />
                        )}
                        {chalPct > 0 && (
                          <div className="w-full bg-amber-600 dark:bg-amber-400" style={{ height: `${chalPct}%` }} />
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-[2px] bg-slate-200 dark:bg-slate-800 rounded-full" />
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-indigo-600 dark:bg-indigo-400" aria-hidden="true" />
              Positive
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-400 dark:bg-slate-500" aria-hidden="true" />
              Mixed or neutral
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-amber-600 dark:bg-amber-400" aria-hidden="true" />
              Challenging
            </span>
          </div>
        </div>

        {/* Energy Line Chart */}
        {energyPoints.length >= 2 && (
          <div className="mt-6">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Recorded Energy Arc
              </h4>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                1 = drained · 5 = energized
              </span>
            </div>
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-4 overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto min-w-[360px]"
                role="img"
                aria-label="Line chart of monthly recorded energy scores from 1 to 5"
              >
                {[1, 2, 3, 4, 5].map((tick) => (
                  <g key={tick}>
                    <line
                      x1={padX}
                      x2={chartWidth - padX}
                      y1={toY(tick)}
                      y2={toY(tick)}
                      className="stroke-slate-100 dark:stroke-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 10}
                      y={toY(tick) + 3}
                      textAnchor="end"
                      className="fill-slate-400 dark:fill-slate-500 font-mono"
                      fontSize="10"
                    >
                      {tick}
                    </text>
                  </g>
                ))}
                <path
                  d={linePath}
                  fill="none"
                  className="stroke-indigo-600 dark:stroke-indigo-400"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {energyPoints.map((p) => (
                  <g key={p.label}>
                    <circle
                      cx={toX(p.idx)}
                      cy={toY(p.val)}
                      r="3.5"
                      className="fill-white dark:fill-[#11192C] stroke-indigo-600 dark:stroke-indigo-400"
                      strokeWidth="2"
                    />
                    <text
                      x={toX(p.idx)}
                      y={chartHeight - 2}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 font-mono"
                      fontSize="9.5"
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Category Distribution */}
      <div className="lg:col-span-5">
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Category Distribution
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {categories.length} {categories.length === 1 ? 'area' : 'areas'}
          </span>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#11192C] p-5 space-y-4">
          {categories.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Add or include records to see how your year distributed across categories.
            </p>
          ) : (
            categories.map((cat) => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs gap-3">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {cat.category}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                    {cat.count} ({cat.share}%)
                    {cat.avgEnergy !== null ? ` · ${cat.avgEnergy}/5` : ''}
                  </span>
                </div>
                <div className="h-2 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600/85 dark:bg-indigo-400/85 rounded-sm"
                    style={{ width: `${Math.max(4, cat.share)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
