import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Database, Cpu, LogOut, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Topbar({ onMenuClick }) {
  const { user, logout, systemStatus } = useAuth();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    navigate(`/universes?q=${encodeURIComponent(q)}`);
    setSearch('');
  }

  const storageMode = systemStatus?.storage?.storageMode || 'checking';
  const aiMode = systemStatus?.ai?.mode || 'demo-grounded';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#07080d]/85 px-4 backdrop-blur-md lg:px-8">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearch} className="relative hidden w-full max-w-md sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search universes, genres, or franchises..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-2 pl-9 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500/60 focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5">
        <span
          title={
            storageMode === 'mongodb'
              ? 'Connected to MongoDB'
              : 'MongoDB offline — running verified starter dataset in demo-memory mode'
          }
          className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium md:inline-flex ${
            storageMode === 'mongodb'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
          }`}
        >
          <Database className="h-3 w-3" />
          {storageMode === 'mongodb' ? 'MongoDB' : 'Demo Store'}
        </span>

        <span
          title={systemStatus?.ai?.note || 'Data-grounded mode'}
          className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium xl:inline-flex ${
            aiMode === 'live-llm'
              ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
              : 'border-violet-500/30 bg-violet-500/10 text-violet-300'
          }`}
        >
          <Cpu className="h-3 w-3" />
          {aiMode === 'live-llm' ? 'Live LLM' : 'Demo-Grounded AI'}
        </span>

        {user ? (
          <div className="flex items-center gap-2">
            <Link
              to="/settings"
              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-500/40"
            >
              <UserCircle2 className="h-4 w-4 text-violet-400" />
              <span className="hidden sm:inline">{user.name}</span>
              <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] uppercase text-violet-300">
                {user.role}
              </span>
            </Link>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              className="rounded-xl border border-slate-800 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-violet-900/30 hover:from-violet-500 hover:to-sky-500"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
