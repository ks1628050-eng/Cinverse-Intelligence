import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Characters() {
  const [characters, setCharacters] = useState([]);
  const [universes, setUniverses] = useState([]);
  const [universeFilter, setUniverseFilter] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/universes').then((r) => setUniverses(r.data.universes || [])).catch(() => {});
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/characters', {
        params: {
          universe: universeFilter || undefined,
          q: q || undefined,
        },
      });
      setCharacters(res.data.items || []);
    } catch (err) {
      setError(getApiError(err, 'Failed to load characters.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [universeFilter]);

  const univMap = new Map(universes.map((u) => [u.id, u.shortName || u.name]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Character Intelligence Explorer</h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect character appearances, storyline development arcs, statuses, and interactive relationship graphs.
        </p>
      </div>

      <div className="cv-card flex flex-col gap-3 p-4 sm:flex-row">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="relative flex-1"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search character name or alias..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </form>
        <select
          value={universeFilter}
          onChange={(e) => setUniverseFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="">All universes</option>
          {universes.map((u) => (
            <option key={u.id} value={u.slug}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}
      {loading ? (
        <LoadingState />
      ) : characters.length === 0 ? (
        <EmptyState title="No characters match your filter" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((c) => (
            <Link key={c.id} to={`/characters/${c.id}`} className="cv-card cv-card-hover p-5">
              <div className="flex items-start gap-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-lg"
                  style={{ background: c.avatarAccent || '#7c3aed' }}
                >
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="truncate font-display text-base font-bold text-white">{c.name}</h2>
                    <StatusBadge value={c.verificationStatus} />
                  </div>
                  <p className="text-xs text-sky-400">{c.alias || c.role}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {univMap.get(c.universeId) || 'Universe'} • {c.status}
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-300">{c.biography}</p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                <span>{(c.appearances || []).length} appearances</span>
                <span className="text-violet-400">Inspect profile →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
