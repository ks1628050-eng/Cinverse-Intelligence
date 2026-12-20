import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe2,
  Clock3,
  Users,
  Network,
  Sparkles,
  FlaskConical,
  Clapperboard,
  FolderKanban,
  Settings,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/universes', label: 'Explore Universes', icon: Globe2 },
  { to: '/timeline', label: 'Timeline', icon: Clock3 },
  { to: '/characters', label: 'Characters', icon: Users },
  { to: '/graph', label: 'Connection Graph', icon: Network },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { to: '/lab', label: 'Reverse Eng. Lab', icon: FlaskConical },
  { to: '/studio', label: 'Creator Studio', icon: Clapperboard },
  { to: '/projects', label: 'My Projects', icon: FolderKanban },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800/80 bg-[#0a0c15] transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 shadow-lg shadow-violet-900/40">
              <Network className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-tight text-white">CineVerse</div>
              <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-sky-400">
                Intelligence
              </div>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/25 to-sky-600/15 text-white ring-1 ring-violet-500/35'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-xs font-semibold text-slate-200">8-Agent Architecture</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Orchestrator delegates to Research, Timeline, Character, Connection, Continuity, Story & Creator agents.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
