import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock3, GitBranch, ExternalLink, Search } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function TimelineExplorer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [universes, setUniverses] = useState([]);
  const [universe, setUniverse] = useState(searchParams.get('universe') || 'mcu');
  const [type, setType] = useState('chronological');
  const [characterId, setCharacterId] = useState('');
  const [arc, setArc] = useState('');
  const [q, setQ] = useState('');
  const [timeline, setTimeline] = useState({ entries: [], availableCharacters: [], availableArcs: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/universes').then((r) => setUniverses(r.data.universes || [])).catch(() => {});
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/timelines', {
        params: { universe, type, characterId: characterId || undefined, arc: arc || undefined, q: q || undefined },
      });
      setTimeline(res.data);
    } catch (err) {
      setError(getApiError(err, 'Failed to load timeline.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [universe, type, characterId, arc]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Timeline Explorer</h1>
        <p className="mt-1 text-sm text-slate-400">
          Switch between release order, in-universe chronology, character tracks, and event milestones.
        </p>
      </div>

      <div className="cv-card grid gap-3 p-4 md:grid-cols-5">
        <select
          value={universe}
          onChange={(e) => {
            setUniverse(e.target.value);
            setCharacterId('');
            setArc('');
            setSearchParams({ universe: e.target.value });
          }}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
        >
          {universes.map((u) => (
            <option key={u.id} value={u.slug}>
              {u.name}
            </option>
          ))}
        </select>

        <div className="flex rounded-xl border border-slate-700 bg-slate-900 p-0.5 md:col-span-2">
          {[
            { id: 'chronological', label: 'Chronological' },
            { id: 'release', label: 'Release' },
            { id: 'event', label: 'Events' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setType(tab.id)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                type === tab.id ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={characterId}
          onChange={(e) => setCharacterId(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="">All characters</option>
          {(timeline.availableCharacters || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={arc}
          onChange={(e) => setArc(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
        >
          <option value="">All story arcs</option>
          {(timeline.availableArcs || []).map((a) => (
            <option key={a.id} value={a.name}>
              {a.name}
            </option>
          ))}
        </select>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="relative md:col-span-5"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by title, year, event, or character..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/70 py-2 pl-9 pr-4 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </form>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}
      {loading ? (
        <LoadingState />
      ) : timeline.entries.length === 0 ? (
        <EmptyState title="No timeline entries match these filters" />
      ) : (
        <div className="relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-px before:bg-gradient-to-b before:from-violet-500 before:via-sky-500/60 before:to-slate-800">
          {timeline.entries.map((entry) => (
            <article key={`${entry.id}-${entry.order}`} className="cv-card relative p-5">
              <div className="absolute -left-[22px] top-6 h-3 w-3 rounded-full border-2 border-[#07080d] bg-violet-400 shadow-lg shadow-violet-500/40" />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                      #{entry.order}
                    </span>
                    <span className="text-xs font-medium uppercase tracking-wider text-sky-400">
                      {entry.itemType}
                    </span>
                    {entry.isFlashback && <StatusBadge value="alternate" label="Flashback / Prequel" />}
                    {entry.verificationStatus && <StatusBadge value={entry.verificationStatus} />}
                  </div>
                  <h2 className="font-display mt-1.5 text-lg font-bold text-white">{entry.title}</h2>
                </div>
                <div className="text-right text-xs">
                  <div className="inline-flex items-center gap-1.5 font-medium text-sky-300">
                    <Clock3 className="h-3.5 w-3.5" />
                    In-Universe: {entry.inUniverseDate}
                  </div>
                  {entry.releaseDate && <div className="mt-0.5 text-slate-400">Released: {entry.releaseDate}</div>}
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{entry.summary}</p>
              {entry.impact && <p className="mt-1.5 text-xs text-violet-300">Downstream impact: {entry.impact}</p>}

              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <GitBranch className="h-3 w-3 text-slate-500" />
                  {entry.branch}
                </span>
                {entry.storyArc && <span>Arc: {entry.storyArc}</span>}
                {entry.characters?.length > 0 && <span>Characters: {entry.characters.join(', ')}</span>}
              </div>

              {entry.connectedStories?.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {entry.connectedStories.map((cs) => (
                    <span key={cs} className="rounded-md border border-slate-800 bg-slate-900/70 px-2 py-0.5 text-[10px] text-slate-300">
                      ↔ {cs}
                    </span>
                  ))}
                </div>
              )}

              {entry.sources?.[0]?.url && (
                <div className="mt-3 border-t border-slate-800/70 pt-2">
                  <a
                    href={entry.sources[0].url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                  >
                    {entry.sources[0].label} <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
