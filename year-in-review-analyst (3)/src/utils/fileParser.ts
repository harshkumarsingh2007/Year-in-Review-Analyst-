import type { SentimentTone, YearRecord } from '../types';

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeTone(raw: unknown): SentimentTone {
  const v = String(raw || '').toLowerCase();
  if (v.includes('pos') || v.includes('win') || v.includes('good')) return 'positive';
  if (v.includes('chal') || v.includes('neg') || v.includes('hard') || v.includes('low')) return 'challenging';
  if (v.includes('mix')) return 'mixed';
  return 'neutral';
}

export function parseUploadedFile(
  filename: string,
  content: string,
  existingCount: number,
  yearLabel: string
): YearRecord[] {
  const lower = filename.toLowerCase();

  if (lower.endsWith('.json')) {
    const parsed = JSON.parse(content);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.records)
        ? parsed.records
        : Array.isArray(parsed.workspace?.records)
          ? parsed.workspace.records
          : [parsed];

    return list.map((item: Record<string, unknown>, idx: number) => ({
      id: `R${String(existingCount + idx + 1).padStart(2, '0')}`,
      date: String(item.date || `${yearLabel}-06-01`).slice(0, 10),
      title: String(item.title || `Entry ${existingCount + idx + 1}`),
      category: String(item.category || 'Other'),
      summary: String(item.summary || item.notes || item.description || item.content || ''),
      source: String(item.source || filename),
      energy:
        item.energy !== undefined && !Number.isNaN(Number(item.energy))
          ? Math.min(5, Math.max(1, Number(item.energy)))
          : undefined,
      tone: normalizeTone(item.tone),
      sensitive: Boolean(item.sensitive),
      excluded: false,
      metrics: item.metrics ? String(item.metrics) : undefined,
    }));
  }

  if (lower.endsWith('.csv')) {
    const lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];

    const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
    const col = (names: string[]) => headers.findIndex((h) => names.some((n) => h.includes(n)));

    const dateIdx = col(['date', 'day', 'time']);
    const titleIdx = col(['title', 'name', 'subject', 'event']);
    const catIdx = col(['category', 'area', 'domain', 'type', 'tag']);
    const sumIdx = col(['summary', 'note', 'detail', 'body', 'desc']);
    const srcIdx = col(['source', 'origin']);
    const engIdx = col(['energy', 'mood', 'score']);
    const toneIdx = col(['tone', 'sentiment']);
    const sensIdx = col(['sensitive', 'private']);
    const metIdx = col(['metric', 'result', 'number']);

    return lines.slice(1).map((line, idx) => {
      const cells = splitCsvLine(line);
      const rawEnergy = engIdx >= 0 ? Number(cells[engIdx]) : NaN;
      const rawSens = sensIdx >= 0 ? String(cells[sensIdx]).toLowerCase() : '';
      return {
        id: `R${String(existingCount + idx + 1).padStart(2, '0')}`,
        date: (dateIdx >= 0 && cells[dateIdx] ? cells[dateIdx] : `${yearLabel}-06-01`).slice(0, 10),
        title: titleIdx >= 0 && cells[titleIdx] ? cells[titleIdx] : `Imported Entry ${idx + 1}`,
        category: catIdx >= 0 && cells[catIdx] ? cells[catIdx] : 'Other',
        summary: sumIdx >= 0 && cells[sumIdx] ? cells[sumIdx] : cells.join(' — '),
        source: srcIdx >= 0 && cells[srcIdx] ? cells[srcIdx] : filename,
        energy: !Number.isNaN(rawEnergy) ? Math.min(5, Math.max(1, rawEnergy)) : undefined,
        tone: toneIdx >= 0 ? normalizeTone(cells[toneIdx]) : 'neutral',
        sensitive: rawSens === 'true' || rawSens === 'yes' || rawSens === '1',
        excluded: false,
        metrics: metIdx >= 0 && cells[metIdx] ? cells[metIdx] : undefined,
      };
    });
  }

  // Plain text / Markdown: split by blank lines or heading markers
  const blocks = content
    .split(/\n{2,}|(?=^#{1,3}\s)/m)
    .map((b) => b.trim())
    .filter((b) => b.length > 8);

  return blocks.map((block, idx) => {
    const firstLine = block.split('\n')[0].replace(/^#+\s*/, '').trim();
    const rest = block.split('\n').slice(1).join(' ').trim();
    const dateMatch = block.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    return {
      id: `R${String(existingCount + idx + 1).padStart(2, '0')}`,
      date: dateMatch ? dateMatch[1] : `${yearLabel}-${String((idx % 12) + 1).padStart(2, '0')}-15`,
      title: firstLine.slice(0, 72) || `Note ${idx + 1}`,
      category: 'Other',
      summary: rest || block,
      source: filename,
      tone: 'neutral' as SentimentTone,
      sensitive: false,
      excluded: false,
    };
  });
}
