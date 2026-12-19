import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { ReflectionWorkspace } from '../types';
import {
  buildWrappedCardData,
  downloadWrappedCardPng,
  type WrappedCardFormat,
  type WrappedCardTheme,
} from '../utils/wrappedCardCanvas';

interface WrappedCardProps {
  workspace: ReflectionWorkspace;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function WrappedCard({ workspace, onNotify }: WrappedCardProps) {
  const [format, setFormat] = useState<WrappedCardFormat>('portrait');
  const [cardTheme, setCardTheme] = useState<WrappedCardTheme>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light'
  );

  const data = useMemo(() => buildWrappedCardData(workspace), [workspace]);
  const maxMonthCount = Math.max(1, ...data.monthly.map((m) => m.count));
  const totalTones =
    data.toneCounts.positive +
    data.toneCounts.mixed +
    data.toneCounts.challenging +
    data.toneCounts.neutral;

  const isDarkCard = cardTheme === 'dark';

  const handleDownload = () => {
    try {
      const filename = downloadWrappedCardPng(data, format, cardTheme);
      onNotify(`Downloaded Wrapped card: ${filename}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to export PNG card.', true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-1 p-1 rounded-md bg-slate-200/70 dark:bg-slate-800/70"
            role="group"
            aria-label="Card aspect ratio"
          >
            <button
              type="button"
              onClick={() => setFormat('portrait')}
              aria-pressed={format === 'portrait'}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                format === 'portrait'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Portrait 4:5
            </button>
            <button
              type="button"
              onClick={() => setFormat('landscape')}
              aria-pressed={format === 'landscape'}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                format === 'landscape'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Slide 16:9
            </button>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-md bg-slate-200/70 dark:bg-slate-800/70"
            role="group"
            aria-label="Card appearance"
          >
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              aria-pressed={cardTheme === 'light'}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                cardTheme === 'light'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              aria-pressed={cardTheme === 'dark'}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                cardTheme === 'dark'
                  ? 'bg-white dark:bg-[#11192C] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Download PNG
        </button>
      </div>

      <div
        className={`rounded-lg p-4 sm:p-6 border border-slate-200 dark:border-slate-800 transition-colors ${
          isDarkCard ? 'bg-[#0B1120]' : 'bg-slate-50'
        }`}
      >
        <div
          className={`mx-auto rounded-md border p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors ${
            format === 'portrait' ? 'max-w-[500px]' : 'max-w-full'
          } ${
            isDarkCard
              ? 'bg-[#11192C] border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className="space-y-3">
            <p className={`text-[11px] font-mono tabular-nums ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
              {data.yearLabel} · {data.modeLabel} · {data.subjectName}
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-medium tracking-tight leading-[1.15] [text-wrap:balance]">
              {data.headline}
            </h2>
            <p
              className={`font-serif-display italic text-sm sm:text-[15px] leading-relaxed ${
                isDarkCard ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {data.subtitle}
            </p>
          </div>

          <div
            className={`grid ${
              format === 'portrait' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
            } gap-x-6 gap-y-4 py-5 border-y ${
              isDarkCard ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <div>
              <span className={`block text-[11px] ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
                Included Records
              </span>
              <span className="font-serif-display text-2xl font-medium tabular-nums">
                {data.includedCount}
              </span>
            </div>
            <div>
              <span className={`block text-[11px] ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
                Active Quarters
              </span>
              <span className="font-serif-display text-2xl font-medium tabular-nums">
                {data.activeQuarters} / 4
              </span>
            </div>
            <div>
              <span className={`block text-[11px] ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
                Average Energy
              </span>
              <span className="font-serif-display text-2xl font-medium tabular-nums">
                {data.avgEnergyLabel}
              </span>
            </div>
            <div>
              <span className={`block text-[11px] ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
                Top Focus Area
              </span>
              <span className="font-serif-display text-xl sm:text-2xl font-medium truncate block">
                {data.topCategory}
                {data.topCategoryShare > 0 && (
                  <span className={`text-xs font-mono ml-1.5 tabular-nums ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
                    {data.topCategoryShare}%
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2 text-[11px]">
              <span className={isDarkCard ? 'text-slate-400' : 'text-slate-500'}>
                Monthly Cadence
              </span>
              {totalTones > 0 && (
                <span className={`font-mono tabular-nums ${isDarkCard ? 'text-slate-400' : 'text-slate-500'}`}>
                  {data.toneCounts.positive} pos · {data.toneCounts.mixed} mix · {data.toneCounts.challenging} chg
                </span>
              )}
            </div>
            <div className="grid grid-cols-12 gap-1.5 items-end h-16" aria-label="Monthly record cadence">
              {data.monthly.map((m) => {
                const heightPct = m.count > 0 ? Math.max(18, Math.round((m.count / maxMonthCount) * 100)) : 6;
                return (
                  <div key={m.monthIndex} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-[2px] ${
                        m.count > 0
                          ? isDarkCard
                            ? 'bg-indigo-400'
                            : 'bg-indigo-700'
                          : isDarkCard
                            ? 'bg-slate-800'
                            : 'bg-slate-200'
                      }`}
                      title={`${m.label}: ${m.count} ${m.count === 1 ? 'record' : 'records'}`}
                    />
                    <span className={`text-[10px] font-mono ${isDarkCard ? 'text-slate-500' : 'text-slate-400'}`}>
                      {m.label[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {data.topHighlightTitle && (
            <div className={`pt-4 border-t space-y-1 ${isDarkCard ? 'border-slate-800' : 'border-slate-200'}`}>
              <span className={`block text-[11px] font-mono ${isDarkCard ? 'text-indigo-400' : 'text-indigo-700'}`}>
                Key Turning Point
              </span>
              <p className="text-sm font-medium leading-snug">{data.topHighlightTitle}</p>
            </div>
          )}

          <div
            className={`pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono ${
              isDarkCard ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            }`}
          >
            <span>Year-in-Review Analyst</span>
            <span>
              {data.sensitiveWithheld > 0
                ? `${data.sensitiveWithheld} sensitive withheld · Privacy-safe`
                : 'Privacy-safe snapshot'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
