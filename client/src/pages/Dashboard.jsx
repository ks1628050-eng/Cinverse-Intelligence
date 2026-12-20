import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe2,
  Film,
  Users,
  Network,
  AlertTriangle,
  Sparkles,
  Clock3,
  Clapperboard,
  FlaskConical,
  Search,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { api, getApiError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function onSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/universes?q=${encodeURIComponent(query.trim())}`);
  }

  if (loading) return <LoadingState label="Initializing CineVerse Intelligence..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  const { stats, featuredUniverses, recentlyExplored, universeCounts, trendingTopics, systemStatus } = data;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-violet-950/55 via-[#0d101b] to-sky-950/45 p-6 lg:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
            <Sparkles className="h-3.5 w-3.5" />
            {user ? `Welcome back, ${user.name}` : 'Cinematic Universe Intelligence Platform'}
          </div>
          <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-white lg:text-4xl">
            Research, reverse engineer, and architect interconnected cinematic universes.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 lg:text-base">
            Explore verified timelines, character hubs, and cross-movie connections — or step into Creator Studio to plan your own original franchise with automated continuity auditing.
          </p>

          <form onSubmit={onSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search MCU, Star Wars, Wizarding World, DCU, Avatar..."
                className="w-full rounded-xl border border-slate-700/80 bg-[#080a12]/90 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 hover:from-violet-500 hover:to-sky-500"
            >
              Search Universes
            </button>
          </form>

          {systemStatus?.storage?.storageMode !== 'mongodb' && (
            <p className="mt-4 text-xs text-amber-300/90">
              Transparent mode: MongoDB is currently offline, so CineVerse is serving its verified starter dataset from the in-memory store. Start MongoDB to persist edits across restarts.
            </p>
          )}
        </div>
      </section>

      {/* Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Indexed Universes" value={stats.universes} hint="Public franchise graphs" icon={Globe2} accent="violet" />
        <StatCard label="Movies & Series" value={stats.movies + stats.series} hint={`${stats.movies} films • ${stats.series} series`} icon={Film} accent="sky" />
        <StatCard label="Characters & Connections" value={stats.characters} hint={`${stats.relationships} verified graph edges`} icon={Network} accent="emerald" />
        <StatCard label="Continuity Issues" value={stats.continuityIssues} hint="Tracked w/ evidence & status" icon={AlertTriangle} accent="amber" />
      </section>

      {/* Quick Module Actions */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/timeline', title: 'Timeline Explorer', desc: 'Release vs chronological & event tracks', icon: Clock3, color: 'text-sky-400' },
          { to: '/graph', title: 'Connection Graph', desc: 'Interactive React Flow node network', icon: Network, color: 'text-violet-400' },
          { to: '/assistant', title: 'AI Universe Assistant', desc: '8-agent orchestrated research desk', icon: Sparkles, color: 'text-fuchsia-400' },
          { to: '/studio', title: 'Creator Studio', desc: 'Build private original universes', icon: Clapperboard, color: 'text-emerald-400' },
        ].map(({ to, title, desc, icon: Icon, color }) => (
          <Link key={to} to={to} className="cv-card cv-card-hover group flex items-start gap-3.5 p-5">
            <div className={`mt-0.5 rounded-xl bg-slate-900 p-2.5 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-white">{title}</h2>
                <ArrowRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-400" />
              </div>
              <p className="mt-1 text-xs text-slate-400">{desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Analytics + Trending Topics */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="cv-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">Cross-Universe Coverage</h2>
              <p className="text-xs text-slate-400">Indexed titles, characters, and verified connection edges</p>
            </div>
            <Link to="/lab" className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300">
              <FlaskConical className="h-3.5 w-3.5" />
              Open Lab
            </Link>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={universeCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1322',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="movies" name="Movies" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="characters" name="Characters" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="connections" name="Connections" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cv-card p-6">
          <h2 className="font-display text-base font-semibold text-white">Trending Research Topics</h2>
          <p className="mt-1 text-xs text-slate-400">Launch directly in the AI Universe Assistant</p>
          <div className="mt-4 space-y-2.5">
            {trendingTopics.map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() =>
                  navigate(
                    `/assistant?prompt=${encodeURIComponent(topic.query)}&universe=${encodeURIComponent(
                      topic.universeSlug
                    )}`
                  )
                }
                className="flex w-full items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/50 px-3.5 py-2.5 text-left text-xs text-slate-200 transition-colors hover:border-violet-500/50 hover:bg-violet-500/10"
              >
                <span className="font-medium">{topic.label}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-violet-400" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured & Recently Explored */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Featured Cinematic Universes</h2>
            <p className="text-xs text-slate-400">
              Each universe retains its own continuity model, timeline rules, and verified citations.
            </p>
          </div>
          <Link to="/universes" className="text-xs font-medium text-violet-400 hover:text-violet-300">
            View all →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featuredUniverses.map((u) => (
            <Link
              key={u.id}
              to={`/universes/${u.slug}`}
              className={`cv-card cv-card-hover flex flex-col justify-between bg-gradient-to-br ${u.coverGradient} p-5`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-300">
                    {u.studio}
                  </span>
                  <StatusBadge value={u.verificationStatus} />
                </div>
                <h3 className="font-display mt-2 text-lg font-bold text-white">{u.name}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">{u.overview}</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <StatusBadge value={u.continuityModel} />
                <span className="text-[11px] font-medium text-sky-300">Explore blueprint →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {recentlyExplored?.length > 0 && (
        <section className="cv-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Users className="h-4 w-4 text-sky-400" />
              Recently Explored
            </div>
            <div className="flex flex-wrap gap-2">
              {recentlyExplored.map((u) => (
                <Link
                  key={u.id}
                  to={`/universes/${u.slug}`}
                  className="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-violet-500/50 hover:text-white"
                >
                  {u.shortName || u.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
