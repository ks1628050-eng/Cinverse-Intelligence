import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ErrorBanner({ message, onRetry = null }) {
  if (!message) return null;
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-rose-400/30 px-2.5 py-1 text-xs font-medium hover:bg-rose-500/20"
        >
          Retry
        </button>
      )}
    </div>
  );
}
