import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Network } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getApiError } from '../api/client.js';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'creator' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate('/studio');
    } catch (err) {
      setError(getApiError(err, 'Authentication failed.'));
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo() {
    setMode('login');
    setForm({ ...form, email: 'creator@cineverse.ai', password: 'CineVerse123!' });
  }

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="cv-card p-7">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-sky-500">
            <Network className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-white">
            {mode === 'login' ? 'Sign in to CineVerse' : 'Create Your Account'}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Access private Creator Studio projects and persisted research history.
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-1.5 ${mode === 'login' ? 'bg-violet-600 text-white' : 'text-slate-400'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-1.5 ${mode === 'register' ? 'bg-violet-600 text-white' : 'text-slate-400'}`}
          >
            Register
          </button>
        </div>

        {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs text-slate-300">Full Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs text-slate-300">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Password</label>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 6 : 1}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs text-slate-300">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="creator">Creator (Filmmaker / Writer)</option>
                <option value="user">Audience / Researcher</option>
                <option value="guest">Guest</option>
              </select>
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-sky-500 disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={fillDemo}
          className="mt-4 w-full rounded-xl border border-slate-700 py-2 text-xs font-medium text-sky-300 hover:border-sky-500/40"
        >
          Fill Demo Creator Credentials
        </button>
      </div>
    </div>
  );
}
