import React from 'react';

const STYLES = {
  verified: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  canon: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  original: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  alternate: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  partial: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  unverified: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  hypothetical: 'border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300',
  disputed: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  confirmed: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  resolved: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  open: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  high: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  low: 'border-slate-600/50 bg-slate-700/30 text-slate-300',
  critical: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

export default function StatusBadge({ value, label }) {
  const key = String(value || '').toLowerCase();
  const cls = STYLES[key] || 'border-slate-700 bg-slate-800/70 text-slate-300';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${cls}`}>
      {label || String(value || '').replaceAll('_', ' ')}
    </span>
  );
}
