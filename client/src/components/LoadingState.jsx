import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Loading intelligence data...' }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-900/30 p-8 text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
