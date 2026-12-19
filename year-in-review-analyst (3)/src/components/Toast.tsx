import { X } from 'lucide-react';

export interface ToastMessage {
  message: string;
  isError: boolean;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role={toast.isError ? 'alert' : 'status'}
      aria-live={toast.isError ? 'assertive' : 'polite'}
      className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-md border px-4 py-3 text-xs font-medium shadow-lg transition-opacity ${
        toast.isError
          ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          : 'bg-slate-900 dark:bg-slate-100 border-slate-800 dark:border-slate-200 text-white dark:text-slate-900'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="leading-relaxed">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="opacity-70 hover:opacity-100 shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
