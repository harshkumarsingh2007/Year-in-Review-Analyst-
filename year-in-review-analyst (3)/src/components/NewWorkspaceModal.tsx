import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { WorkspaceMode } from '../types';

interface NewWorkspaceModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, mode: WorkspaceMode, yearLabel: string) => void;
}

export function NewWorkspaceModal({ open, onClose, onCreate }: NewWorkspaceModalProps) {
  const [name, setName] = useState('');
  const [year, setYear] = useState('2026');
  const [mode, setMode] = useState<WorkspaceMode>('personal');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(name, mode, year);
    setName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create new workspace"
    >
      <div
        className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/65 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11192C] p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-xl font-medium text-slate-900 dark:text-slate-100">
            New Reflection Workspace
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="new-ws-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Person or Team Name
            </label>
            <input
              id="new-ws-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Rivera or Platform Team"
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-ws-year"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Year
              </label>
              <input
                id="new-ws-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="new-ws-mode"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Perspective
              </label>
              <select
                id="new-ws-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as WorkspaceMode)}
                className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="personal">Personal</option>
                <option value="team">Team</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium rounded-md bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white"
          >
            Create Workspace
          </button>
        </div>
      </form>
    </div>
  );
}
