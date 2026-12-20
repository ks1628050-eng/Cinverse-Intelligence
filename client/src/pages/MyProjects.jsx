import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Lock, ArrowRight, Bot } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function MyProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const taskRes = await api.get('/agents/tasks');
        setTasks(taskRes.data.tasks || []);
        if (user) {
          const pRes = await api.get('/creator/projects');
          setProjects(pRes.data.projects || []);
        }
      } catch (err) {
        setError(getApiError(err, 'Could not load projects.'));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">My Projects & Agent Activity</h1>
          <p className="mt-1 text-sm text-slate-400">
            Access your private original universes and inspect recent multi-agent delegations.
          </p>
        </div>
        <Link
          to="/studio"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Open Creator Studio
        </Link>
      </div>

      {error && <ErrorBanner message={error} />}

      {!user ? (
        <div className="cv-card p-6 text-sm text-slate-300">
          <Lock className="mb-2 h-5 w-5 text-violet-400" />
          Sign in to view your private creator projects. Demo login: <strong>creator@cineverse.ai</strong> / <strong>CineVerse123!</strong>
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects saved yet"
          description="Create an original cinematic universe in Creator Studio."
          action={
            <Link to="/studio" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white">
              Go to Creator Studio
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Link key={p.id} to={`/studio?project=${p.id}`} className="cv-card cv-card-hover p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-300">
                  <FolderKanban className="h-3.5 w-3.5" />
                  {p.genre}
                </span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                  {p.visibility}
                </span>
              </div>
              <h2 className="font-display mt-2 text-lg font-bold text-white">{p.name}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">{p.description || p.tagline}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-[11px] text-slate-400">
                <span>
                  {p.counts?.movies ?? 0} movies • {p.counts?.characters ?? 0} chars • {p.counts?.planned ?? 0} planned
                </span>
                <span className="inline-flex items-center gap-1 text-sky-400">
                  Open <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <section className="cv-card p-5">
        <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
          <Bot className="h-4 w-4 text-sky-400" />
          Recent Multi-Agent Task Log ({tasks.length})
        </h2>
        {tasks.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">Ask the AI Assistant or run a continuity check to log delegated agent tasks.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {tasks.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-violet-300">{t.agentName}</span>
                  <span className="text-[11px] text-slate-500">
                    {t.executionMode} • {t.durationMs}ms
                  </span>
                </div>
                <p className="mt-1 text-slate-300">Query: {t.inputQuery}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{t.outputSummary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
