import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Film,
  Tv,
  Users,
  Network,
  Clock3,
  FlaskConical,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function UniverseDetail() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/universes/${slug}/overview`);
      setData(res.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load universe details.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [slug]);

  async function setIssueStatus(issueId, status) {
    try {
      const res = await api.patch(`/continuity-issues/${issueId}`, { status });
      setData((prev) => ({
        ...prev,
        continuityIssues: prev.continuityIssues.map((i) => (i.id === issueId ? res.data.issue : i)),
      }));
    } catch (err) {
      setError(getApiError(err, 'Could not update issue status.'));
    }
  }

  if (loading) return <LoadingState label={`Loading ${slug}...`} />;
  if (error && !data) return <ErrorBanner message={error} onRetry={load} />;
  if (!data) return null;

  const { universe, movies, series, characters, events, storyArcs, continuityIssues, sources } = data;

  return (
    <div className="space-y-6">
      <Link to="/universes" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Universe Directory
      </Link>

      {error && <ErrorBanner message={error} />}

      <section className={`rounded-3xl border border-slate-800 bg-gradient-to-br ${universe.coverGradient || 'from-slate-900 to-slate-950'} p-6 lg:p-8`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">{universe.studio}</span>
              <StatusBadge value={universe.continuityModel} />
              <StatusBadge value={universe.canonStatus} />
              <StatusBadge value={universe.verificationStatus} />
            </div>
            <h1 className="font-display mt-3 text-3xl font-bold text-white">{universe.name}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{universe.overview}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/timeline?universe=${universe.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs font-medium text-white hover:border-sky-400/50"
            >
              <Clock3 className="h-3.5 w-3.5 text-sky-400" />
              Timeline
            </Link>
            <Link
              to={`/graph?universe=${universe.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs font-medium text-white hover:border-violet-400/50"
            >
              <Network className="h-3.5 w-3.5 text-violet-400" />
              Connection Graph
            </Link>
            <Link
              to={`/lab?universe=${universe.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Reverse Eng. Lab
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-violet-300">Continuity Rules</div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
              {(universe.continuityRules || []).map((rule) => (
                <li key={rule}>• {rule}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">Phases / Eras</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {(universe.phases || []).map((p) => (
                <span key={p} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Movies & Series */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="cv-card p-5">
          <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
            <Film className="h-4 w-4 text-sky-400" />
            Movies ({movies.length})
          </h2>
          <div className="mt-4 space-y-3">
            {movies.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-sm text-white">{m.title}</div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-400">{m.releaseYear || 'TBD'}</span>
                    <StatusBadge value={m.verificationStatus} />
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  In-universe: <span className="text-slate-200">{m.inUniverseDate}</span> • {m.phase}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.synopsis}</p>
                {m.postCreditNotes && (
                  <p className="mt-1.5 text-[11px] text-violet-300">Post-credit link: {m.postCreditNotes}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="cv-card p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
              <Tv className="h-4 w-4 text-violet-400" />
              Series ({series.length})
            </h2>
            <div className="mt-4 space-y-3">
              {series.length === 0 ? (
                <p className="text-xs text-slate-500">No series indexed for this universe yet.</p>
              ) : (
                series.map((s) => (
                  <div key={s.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{s.title}</span>
                      <span className="text-[11px] text-slate-400">
                        {s.seasons}S • {s.episodes} Ep
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">In-universe: {s.inUniverseDate}</p>
                    <p className="mt-1 text-xs text-slate-300">{s.synopsis}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="cv-card p-5">
            <h2 className="font-display text-base font-semibold text-white">Story Arcs ({storyArcs.length})</h2>
            <div className="mt-3 space-y-3">
              {storyArcs.map((arc) => (
                <div key={arc.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{arc.name}</span>
                    <span className="text-[11px] text-sky-300">{arc.eraOrPhase}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{arc.summary}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(arc.narrativeTechniques || []).map((t) => (
                      <span key={t} className="rounded bg-violet-500/15 px-2 py-0.5 text-[10px] text-violet-200">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Characters */}
      <section className="cv-card p-5">
        <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
          <Users className="h-4 w-4 text-emerald-400" />
          Characters ({characters.length})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((c) => (
            <Link
              key={c.id}
              to={`/characters/${c.id}`}
              className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 transition-colors hover:border-violet-500/50"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ background: c.avatarAccent || '#6366f1' }}
                >
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{c.name}</div>
                  <div className="truncate text-xs text-slate-400">{c.alias || c.role}</div>
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-slate-300">{c.biography}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Continuity Issues & Sources */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="cv-card p-5">
          <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Continuity Issues ({continuityIssues.length})
          </h2>
          <div className="mt-4 space-y-3">
            {continuityIssues.length === 0 ? (
              <p className="text-xs text-slate-500">No tracked continuity conflicts.</p>
            ) : (
              continuityIssues.map((issue) => (
                <div key={issue.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{issue.title}</span>
                    <div className="flex gap-1.5">
                      <StatusBadge value={issue.severity} />
                      <StatusBadge value={issue.status} />
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{issue.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {['confirmed', 'disputed', 'resolved'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setIssueStatus(issue.id, st)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                          issue.status === st
                            ? 'border-violet-500 bg-violet-500/20 text-white'
                            : 'border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        Mark {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="cv-card p-5">
          <h2 className="font-display text-base font-semibold text-white">Key Events & Verified Sources</h2>
          <div className="mt-4 space-y-2.5">
            {events.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{ev.title}</span>
                  <span className="text-[11px] text-sky-300">{ev.inUniverseDate}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{ev.impact}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-slate-800 pt-4">
            <div className="text-xs font-semibold text-slate-300">Sources</div>
            <div className="mt-2 space-y-1.5">
              {[...(universe.sources || []), ...sources].map((s, idx) => (
                <div key={`${s.label}-${idx}`} className="flex items-center justify-between text-xs text-slate-400">
                  <span>{s.label || s.title}</span>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
