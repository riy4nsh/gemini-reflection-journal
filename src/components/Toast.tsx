import React from 'react';
import { AlertCircle, CheckCircle2, X, RefreshCw } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'error' | 'success' | 'info';
  title: string;
  message?: string;
  onRetry?: () => void;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-4 rounded-xl shadow-xl border flex items-start gap-3 transition-all duration-300 ${
            toast.type === 'error'
              ? 'bg-neutral-900 border-rose-500/40 text-rose-200'
              : toast.type === 'success'
              ? 'bg-neutral-900 border-emerald-500/40 text-emerald-200'
              : 'bg-neutral-900 border-amber-500/40 text-amber-200'
          }`}
          role="alert"
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          ) : toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          )}

          <div className="flex-1 text-sm">
            <h4 className="font-semibold text-neutral-100">{toast.title}</h4>
            {toast.message && (
              <p className="text-xs text-neutral-400 mt-1">{toast.message}</p>
            )}
            {toast.onRetry && (
              <button
                onClick={() => {
                  toast.onRetry?.();
                  onDismiss(toast.id);
                }}
                className="mt-2 text-xs font-medium inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Retry Operation
              </button>
            )}
          </div>

          <button
            onClick={() => onDismiss(toast.id)}
            className="text-neutral-400 hover:text-neutral-200 transition-colors p-1"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
