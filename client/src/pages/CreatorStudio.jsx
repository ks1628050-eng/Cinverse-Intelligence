import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Clapperboard,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Film,
  Users,
  BookOpen,
} from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import UniverseGraphCanvas from '../components/UniverseGraphCanvas.jsx';

export default function CreatorStudio() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [activeId, setActiveId] = useState(searchParams.get('project') || '');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);
  const [aiAdvice, setAiAdvice] = useState(null);

  const [newProjOpen, setNewProjOpen] = useState(false);
  const [projForm, setProjForm] = useState({ name: '', tagline: '', genre: 'Sci-Fi', description: '', rules: '' });
  const [movieForm, setMovieForm] = useState({ title: '', phase: 'Phase 1', inUniverseDate: 'Year 1', releaseDate: '', synopsis: '' });
  const [charForm, setCharForm] = useState({ name: '', alias: '', role: 'Lead', firstAppearance: '', biography: '' });
  const [arcForm, setArcForm] = useState({ name: '', eraOrPhase: 'Phase 1', summary: '' });

  async function loadProjects() {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/creator/projects');
      const list = res.data.projects || [];
      setProjects(list);
      const nextId = activeId && list.some((p) => p.id === activeId) ? activeId : list[0]?.id || '';
      setActiveId(nextId);
      if (nextId) await loadDetail(nextId);
      else setDetail(null);
    } catch (err) {
      setError(getApiError(err, 'Could not load Creator Studio projects.'));
    } finally {
      setLoading(false);
    }
  }

  async function loadDetail(id) {
    try {
      const res = await api.get(`/creator/projects/${id}`);
      setDetail(res.data);
      setReport(null);
      setAiAdvice(null);
    } catch (err) {
      setError(getApiError(err, 'Failed to load project workspace.'));
    }
  }

  useEffect(() => {
    loadProjects();
  }, [user]);

  async function handleCreateProject(e) {
    e.preventDefault();
    try {
      const res = await api.post('/creator/projects', {
        name: projForm.name,
        tagline: projForm.tagline,
        genre: projForm.genre,
        description: projForm.description,
        continuityRules: projForm.rules.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      setNewProjOpen(false);
      setProjForm({ name: '', tagline: '', genre: 'Sci-Fi', description: '', rules: '' });
      setActiveId(res.data.project.id);
      setSearchParams({ project: res.data.project.id });
      await loadProjects();
    } catch (err) {
      setError(getApiError(err, 'Failed to create project.'));
    }
  }

  async function handleDeleteProject() {
    if (!detail?.project) return;
    if (!window.confirm(`Delete "${detail.project.name}" permanently?`)) return;
    try {
      await api.delete(`/creator/projects/${detail.project.id}`);
      setActiveId('');
      await loadProjects();
    } catch (err) {
      setError(getApiError(err, 'Could not delete project.'));
    }
  }

  async function handleAddMovie(e) {
    e.preventDefault();
    if (!detail?.project) return;
    try {
      await api.post(`/creator/projects/${detail.project.id}/movies`, movieForm);
      setMovieForm({ title: '', phase: 'Phase 1', inUniverseDate: 'Year 1', releaseDate: '', synopsis: '' });
      await loadDetail(detail.project.id);
    } catch (err) {
      setError(getApiError(err, 'Could not add movie.'));
    }
  }

  async function handleAddCharacter(e) {
    e.preventDefault();
    if (!detail?.project) return;
    try {
      await api.post(`/creator/projects/${detail.project.id}/characters`, charForm);
      setCharForm({ name: '', alias: '', role: 'Lead', firstAppearance: '', biography: '' });
      await loadDetail(detail.project.id);
    } catch (err) {
      setError(getApiError(err, 'Could not add character.'));
    }
  }

  async function handleAddArc(e) {
    e.preventDefault();
    if (!detail?.project) return;
    try {
      await api.post(`/creator/projects/${detail.project.id}/storylines`, arcForm);
      setArcForm({ name: '', eraOrPhase: 'Phase 1', summary: '' });
      await loadDetail(detail.project.id);
    } catch (err) {
      setError(getApiError(err, 'Could not add story arc.'));
    }
  }

  async function runContinuityCheck() {
    if (!detail?.project) return;
    try {
      const res = await api.post(`/creator/projects/${detail.project.id}/continuity-check`);
      setReport(res.data.report);
    } catch (err) {
      setError(getApiError(err, 'Continuity check failed.'));
    }
  }

  async function askCreatorAgent() {
    if (!detail?.project) return;
    try {
      const res = await api.post('/agents/creator', {
        query: `Suggest Phase 1 expansion and crossover opportunities for ${detail.project.name} (${detail.project.genre})`,
        projectId: detail.project.id,
        universeSlug: detail.project.universeId,
      });
      setAiAdvice(res.data.response);
    } catch (err) {
      setError(getApiError(err, 'Creator Agent request failed.'));
    }
  }

  if (!user) {
    return (
      <div className="cv-card mx-auto max-w-xl p-10 text-center">
        <Clapperboard className="mx-auto h-10 w-10 text-violet-400" />
        <h1 className="font-display mt-4 text-2xl font-bold text-white">Creator Studio</h1>
        <p className="mt-2 text-sm text-slate-400">
          All original universe drafts stay private by default. Sign in to create and manage your own cinematic universe blueprints.
        </p>
        <p className="mt-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
          Demo creator login: <strong>creator@cineverse.ai</strong> / <strong>CineVerse123!</strong>
        </p>
        <Link
          to="/login"
          className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In to Creator Studio
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingState label="Opening Creator Studio..." />;

  const graphNodes = detail
    ? [
        ...(detail.movies || []).map((m, i) => ({
          id: m.id,
          type: 'movie',
          label: m.title,
          subtitle: m.inUniverseDate,
          position: { x: 40, y: i * 115 + 40 },
        })),
        ...(detail.characters || []).map((c, i) => ({
          id: c.id,
          type: 'character',
          label: c.name,
          subtitle: c.role,
          position: { x: 360, y: i * 115 + 40 },
        })),
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Creator Studio</h1>
          <p className="mt-1 text-sm text-slate-400">
            Private workspace for designing original cinematic universes, slate timelines, and continuity audits.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {projects.length > 0 && (
            <select
              value={activeId}
              onChange={(e) => {
                setActiveId(e.target.value);
                setSearchParams({ project: e.target.value });
                loadDetail(e.target.value);
              }}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setNewProjOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            New Universe Project
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {!detail ? (
        <EmptyState
          title="No creator projects yet"
          description="Launch your first private cinematic universe to plan movies, characters, story arcs, and continuity checks."
          action={
            <button
              type="button"
              onClick={() => setNewProjOpen(true)}
              className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Create First Project
            </button>
          }
        />
      ) : (
        <>
          {/* Project Header */}
          <section className="cv-card flex flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded bg-violet-500/20 px-2 py-0.5 font-medium text-violet-300">PRIVATE</span>
                <span className="text-slate-400">{detail.project.genre}</span>
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-white">{detail.project.name}</h2>
              <p className="mt-1 text-sm text-slate-300">{detail.project.description || detail.project.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={runContinuityCheck}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Run Continuity Audit
              </button>
              <button
                type="button"
                onClick={askCreatorAgent}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Creator Suggestions
              </button>
              <button
                type="button"
                onClick={handleDeleteProject}
                className="rounded-xl border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15"
                title="Delete project"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </section>

          {report && (
            <div className="cv-card border-amber-500/30 p-5">
              <h3 className="font-display text-sm font-semibold text-amber-300">Continuity Report</h3>
              <p className="mt-1 text-xs text-slate-200">{report.summary}</p>
              <div className="mt-3 space-y-2">
                {report.findings.map((f, i) => (
                  <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
                    <div className="font-semibold text-white">{f.title}</div>
                    <p className="mt-0.5 text-slate-300">{f.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aiAdvice && (
            <div className="cv-card border-violet-500/30 p-5">
              <h3 className="font-display text-sm font-semibold text-violet-300">AI Creator Agent Blueprint</h3>
              <p className="mt-1 text-xs text-slate-200">{aiAdvice.summary}</p>
              <div className="mt-3 grid gap-2 md:grid-cols-2">
                {aiAdvice.findings.map((f, i) => (
                  <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
                    <div className="font-semibold text-white">{f.title}</div>
                    <p className="mt-1 text-slate-300">{f.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Builders */}
          <section className="grid gap-5 lg:grid-cols-3">
            {/* Movie Planner */}
            <div className="cv-card p-5">
              <h3 className="font-display flex items-center gap-2 text-sm font-semibold text-white">
                <Film className="h-4 w-4 text-sky-400" />
                Movies & Slate ({(detail.movies || []).length})
              </h3>
              <form onSubmit={handleAddMovie} className="mt-3 space-y-2">
                <input
                  required
                  value={movieForm.title}
                  onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                  placeholder="Movie title"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={movieForm.phase}
                    onChange={(e) => setMovieForm({ ...movieForm, phase: e.target.value })}
                    placeholder="Phase"
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                  />
                  <input
                    value={movieForm.inUniverseDate}
                    onChange={(e) => setMovieForm({ ...movieForm, inUniverseDate: e.target.value })}
                    placeholder="In-universe date"
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={movieForm.synopsis}
                  onChange={(e) => setMovieForm({ ...movieForm, synopsis: e.target.value })}
                  placeholder="Logline / synopsis"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <button type="submit" className="w-full rounded-lg bg-sky-600/80 py-1.5 text-xs font-semibold text-white hover:bg-sky-500">
                  + Add Movie
                </button>
              </form>
              <div className="mt-4 space-y-2">
                {(detail.movies || []).map((m) => (
                  <div key={m.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                    <div className="font-semibold text-white">{m.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {m.phase} • {m.inUniverseDate}
                    </div>
                  </div>
                ))}
                {(detail.project.releasePlan || []).map((rp, idx) => (
                  <div key={idx} className="rounded-lg border border-dashed border-slate-700 bg-slate-900/30 p-2.5 text-xs">
                    <div className="font-medium text-slate-200">{rp.title} ({rp.format})</div>
                    <div className="text-[11px] text-slate-500">Planned: {rp.plannedDate || 'TBD'} • {rp.status}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Character Database */}
            <div className="cv-card p-5">
              <h3 className="font-display flex items-center gap-2 text-sm font-semibold text-white">
                <Users className="h-4 w-4 text-emerald-400" />
                Characters ({(detail.characters || []).length})
              </h3>
              <form onSubmit={handleAddCharacter} className="mt-3 space-y-2">
                <input
                  required
                  value={charForm.name}
                  onChange={(e) => setCharForm({ ...charForm, name: e.target.value })}
                  placeholder="Character name"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={charForm.alias}
                    onChange={(e) => setCharForm({ ...charForm, alias: e.target.value })}
                    placeholder="Alias / codename"
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                  />
                  <input
                    value={charForm.role}
                    onChange={(e) => setCharForm({ ...charForm, role: e.target.value })}
                    placeholder="Role"
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={charForm.biography}
                  onChange={(e) => setCharForm({ ...charForm, biography: e.target.value })}
                  placeholder="Character arc & bio"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <button type="submit" className="w-full rounded-lg bg-emerald-600/80 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">
                  + Add Character
                </button>
              </form>
              <div className="mt-4 space-y-2">
                {(detail.characters || []).map((c) => (
                  <div key={c.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                    <div className="font-semibold text-white">{c.name}</div>
                    <div className="text-[11px] text-slate-400">{c.role}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Story Arcs */}
            <div className="cv-card p-5">
              <h3 className="font-display flex items-center gap-2 text-sm font-semibold text-white">
                <BookOpen className="h-4 w-4 text-violet-400" />
                Story Arcs ({(detail.storyArcs || []).length})
              </h3>
              <form onSubmit={handleAddArc} className="mt-3 space-y-2">
                <input
                  required
                  value={arcForm.name}
                  onChange={(e) => setArcForm({ ...arcForm, name: e.target.value })}
                  placeholder="Arc name"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <input
                  value={arcForm.eraOrPhase}
                  onChange={(e) => setArcForm({ ...arcForm, eraOrPhase: e.target.value })}
                  placeholder="Era / Phase"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={arcForm.summary}
                  onChange={(e) => setArcForm({ ...arcForm, summary: e.target.value })}
                  placeholder="Core dramatic conflict"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <button type="submit" className="w-full rounded-lg bg-violet-600/80 py-1.5 text-xs font-semibold text-white hover:bg-violet-500">
                  + Add Story Arc
                </button>
              </form>
              <div className="mt-4 space-y-2">
                {(detail.storyArcs || []).map((a) => (
                  <div key={a.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-xs">
                    <div className="font-semibold text-white">{a.name}</div>
                    <div className="text-[11px] text-slate-400">{a.summary}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {graphNodes.length > 0 && (
            <section className="cv-card p-5">
              <h3 className="font-display mb-3 text-base font-semibold text-white">Project Universe Map</h3>
              <UniverseGraphCanvas rawNodes={graphNodes} rawEdges={[]} heightClass="h-[340px]" />
            </section>
          )}
        </>
      )}

      <Modal open={newProjOpen} onClose={() => setNewProjOpen(false)} title="Create Original Universe Project">
        <form onSubmit={handleCreateProject} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs text-slate-300">Project / Universe Name</label>
            <input
              required
              value={projForm.name}
              onChange={(e) => setProjForm({ ...projForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              placeholder="e.g., Meridian Cycle"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={projForm.genre}
              onChange={(e) => setProjForm({ ...projForm, genre: e.target.value })}
              placeholder="Genre"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
            <input
              value={projForm.tagline}
              onChange={(e) => setProjForm({ ...projForm, tagline: e.target.value })}
              placeholder="One-line tagline"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <textarea
            rows={3}
            value={projForm.description}
            onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
            placeholder="Describe the core premise..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          />
          <textarea
            rows={3}
            value={projForm.rules}
            onChange={(e) => setProjForm({ ...projForm, rules: e.target.value })}
            placeholder="Continuity rules (one per line)"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNewProjOpen(false)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-gradient-to-r from-violet-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white">
              Create Private Project
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
