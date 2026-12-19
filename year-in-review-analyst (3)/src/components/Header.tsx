import { Download, Loader2, LogOut, Moon, Plus, Sun } from 'lucide-react';
import type { AuthUser, ReflectionWorkspace } from '../types';
import { formatPhoneDisplay } from '../utils/validation';

export type AppTab = 'records' | 'briefing' | 'explore' | 'next-year' | 'story';

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'records', label: 'Records' },
  { id: 'briefing', label: 'Briefing' },
  { id: 'explore', label: 'Explore' },
  { id: 'next-year', label: 'Next Year' },
  { id: 'story', label: 'Story' },
];

interface HeaderProps {
  tab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  workspaces: ReflectionWorkspace[];
  activeWorkspace: ReflectionWorkspace;
  onSelectWorkspace: (id: string) => void;
  onOpenNewModal: () => void;
  onExportJson: () => void;
  onResetSamples: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  user: AuthUser;
  onSignOut: () => void;
}

export function Header({
  tab,
  onSelectTab,
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onOpenNewModal,
  onExportJson,
  onResetSamples,
  isDark,
  onToggleTheme,
  isAnalyzing,
  onAnalyze,
  user,
  onSignOut,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectTab('records')}
            className="font-serif-display text-lg font-medium tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
          >
            Year-in-Review Analyst
          </button>

          <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-700 dark:bg-indigo-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onAnalyze}
              disabled={isAnalyzing}
              aria-busy={isAnalyzing}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {isAnalyzing && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              {isAnalyzing ? 'Analyzing…' : 'Analyze Year'}
            </button>
          </div>
        </div>

        <nav
          className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 flex items-center gap-5 overflow-x-auto"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-indigo-700 dark:border-indigo-400 text-slate-900 dark:text-slate-50'
                    : 'border-transparent text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50 dark:bg-[#0B1120]">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label htmlFor="workspace-select" className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Workspace
            </label>
            <select
              id="workspace-select"
              value={activeWorkspace.id}
              onChange={(e) => onSelectWorkspace(e.target.value)}
              className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11192C] px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 max-w-[240px]"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name} ({ws.yearLabel} · {ws.mode})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              New
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
              <span className="font-medium max-w-[140px] truncate">{user.name}</span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                {formatPhoneDisplay(user.phone)}
              </span>
            </span>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={onResetSamples}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              Reset Samples
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              {isDark ? 'Light' : 'Dark'}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
