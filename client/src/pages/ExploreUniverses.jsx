import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, Globe2 } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';

export default function ExploreUniverses() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [universes, setUniverses] = useState([]);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    studio: '',
    overview: '',
    continuityModel: 'single_timeline',
    genres: 'Sci-Fi',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function load(term = q) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/universes', { params: term ? { q: term } : {} });
      setUniverses(res.data.universes || []);
    } catch (err) {
      setError(getApiError(err, 'Failed to load universes.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initial = searchParams.get('q') || '';
    setQ(initial);
    load(initial);
  }, [searchParams]);

  function handleSearch(e) {
    e.preventDefault();
    setSearchParams(q.trim() ? { q: q.trim() } : {});
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await api.post('/universes', {
        name: form.name,
        studio: form.studio || 'Custom Entry',
        overview: form.overview,
        continuityModel: form.continuityModel,
        genres: form.genres.split(',').map((g) => g.trim()).filter(Boolean),
        isOriginal: true,
        visibility: 'private',
      });
      setModalOpen(false);
      setForm({ name: '', studio: '', overview: '', continuityModel: 'single_timeline', genres: 'Sci-Fi' });
      load(q);
    } catch (err) {
      setFormError(getApiError(err, 'Could not create universe.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Explore Cinematic Universes</h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse verified franchises and private original universes without mixing continuity rules.
          </p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-sky-500"
          >
            <Plus className="h-4 w-4" />
            Add Custom Universe
          </button>
        ) : (
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-violet-500/50"
          >
            Sign in to add custom entries
          </Link>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by franchise name, genre, or description..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:border-violet-500/50"
        >
          Filter
        </button>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => load(q)} />}
      {loading ? (
        <LoadingState />
      ) : universes.length === 0 ? (
        <EmptyState
          title="No matching universes"
          description="Try clearing your search filter or create a custom universe."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {universes.map((u) => (
            <Link
              key={u.id}
              to={`/universes/${u.slug}`}
              className={`cv-card cv-card-hover flex flex-col justify-between bg-gradient-to-br ${u.coverGradient || 'from-slate-900 to-slate-950'} p-6`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <Globe2 className="h-4 w-4" style={{ color: u.accentColor || '#8b5cf6' }} />
                    <span>{u.studio || 'Franchise'}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <StatusBadge value={u.canonStatus} />
                    <StatusBadge value={u.verificationStatus} />
                  </div>
                </div>
                <h2 className="font-display mt-3 text-xl font-bold text-white">{u.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{u.overview}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(u.genres || []).map((g) => (
                    <span key={g} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-4 gap-2 border-t border-white/10 pt-4 text-center">
                <div>
                  <div className="font-display text-sm font-bold text-white">{u.counts?.movies ?? 0}</div>
                  <div className="text-[10px] text-slate-400">Movies</div>
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-white">{u.counts?.series ?? 0}</div>
                  <div className="text-[10px] text-slate-400">Series</div>
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-white">{u.counts?.characters ?? 0}</div>
                  <div className="text-[10px] text-slate-400">Chars</div>
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-white">{u.counts?.continuityIssues ?? 0}</div>
                  <div className="text-[10px] text-slate-400">Issues</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Custom Universe Entry">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <ErrorBanner message={formError} />}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Universe Name</label>
            <input
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              placeholder="e.g., Astral Pact"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Studio / Label</label>
              <input
                value={form.studio}
                onChange={(e) => setForm({ ...form, studio: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Continuity Model</label>
              <select
                value={form.continuityModel}
                onChange={(e) => setForm({ ...form, continuityModel: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="single_timeline">Single Timeline</option>
                <option value="multiverse">Multiverse</option>
                <option value="branched_eras">Branched Eras</option>
                <option value="layered_canon">Layered Canon</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Overview</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              placeholder="Summarize the premise, scope, and timeline rules..."
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Genres (comma-separated)</label>
            <input
              value={form.genres}
              onChange={(e) => setForm({ ...form, genres: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-sky-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Create Private Universe'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
