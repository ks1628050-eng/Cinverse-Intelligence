import React, { useState } from 'react';
import { Save, Database, Cpu, ShieldCheck } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Settings() {
  const { user, systemStatus, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [defaultUniverseSlug, setDefaultUniverseSlug] = useState(user?.preferences?.defaultUniverseSlug || 'mcu');
  const [showSpeculativeLinks, setShowSpeculativeLinks] = useState(user?.preferences?.showSpeculativeLinks ?? true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSave(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.patch('/auth/profile', {
        name,
        bio,
        preferences: { defaultUniverseSlug, showSpeculativeLinks },
      });
      await refreshUser();
      setMessage('Preferences saved.');
    } catch (err) {
      setError(getApiError(err, 'Could not save preferences.'));
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Settings & Environment Status</h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect live backend connectivity and manage your profile preferences.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="cv-card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Database className="h-4 w-4 text-emerald-400" />
            Database Mode
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Status: <strong className="uppercase">{systemStatus?.storage?.storageMode || 'unknown'}</strong>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {systemStatus?.storage?.connected
              ? 'Persisting all 14 collections directly to MongoDB.'
              : 'MongoDB is currently unreachable. Running verified starter data in memory until MongoDB is started.'}
          </p>
        </div>

        <div className="cv-card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Cpu className="h-4 w-4 text-violet-400" />
            AI Agent Runtime
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Mode: <strong className="uppercase">{systemStatus?.ai?.mode || 'demo-grounded'}</strong>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{systemStatus?.ai?.note}</p>
        </div>
      </section>

      {user ? (
        <form onSubmit={handleSave} className="cv-card space-y-4 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            Profile & Preferences ({user.role})
          </div>
          {error && <ErrorBanner message={error} />}
          {message && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
              {message}
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs text-slate-300">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Default Universe</label>
            <select
              value={defaultUniverseSlug}
              onChange={(e) => setDefaultUniverseSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
            >
              <option value="mcu">Marvel Cinematic Universe</option>
              <option value="dcu">DC Cinematic Universe</option>
              <option value="wizarding-world">Harry Potter Wizarding World</option>
              <option value="star-wars">Star Wars</option>
              <option value="avatar">Avatar (Pandora)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={showSpeculativeLinks}
              onChange={(e) => setShowSpeculativeLinks(e.target.checked)}
            />
            Show explicitly labeled hypothetical/speculative links by default
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-5 py-2.5 text-xs font-semibold text-white"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </form>
      ) : (
        <div className="cv-card p-6 text-xs text-slate-400">
          Sign in to customize your profile, default universe, and speculative-link visibility.
        </div>
      )}
    </div>
  );
}
