import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FlaskConical, Lightbulb, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { api, getApiError } from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function ReverseEngineeringLab() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [universes, setUniverses] = useState([]);
  const [slug, setSlug] = useState(searchParams.get('universe') || 'mcu');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/universes').then((r) => setUniverses(r.data.universes || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/lab/universes/${slug}/analysis`)
      .then((res) => setAnalysis(res.data))
      .catch((err) => setError(getApiError(err, 'Failed to load analysis.')))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display flex items-center gap-2.5 text-2xl font-bold text-white">
            <FlaskConical className="h-6 w-6 text-violet-400" />
            Reverse Engineering & Story Structure Lab
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Analyze structural architecture, centrality, timeline complexity, and extract actionable lessons for original universes.
          </p>
        </div>
        <select
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSearchParams({ universe: e.target.value });
          }}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          {universes.map((u) => (
            <option key={u.id} value={u.slug}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading ? (
        <LoadingState label="Computing universe structural metrics..." />
      ) : analysis ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Timeline Complexity"
              value={`${analysis.metrics.timelineComplexityScore}/100`}
              hint={analysis.universe.continuityModel.replaceAll('_', ' ')}
              accent="violet"
            />
            <StatCard
              label="Graph Density"
              value={analysis.metrics.graphDensity}
              hint={`${analysis.metrics.relationships} verified edges`}
              accent="sky"
            />
            <StatCard
              label="Story Arcs"
              value={analysis.metrics.storyArcs}
              hint={`${analysis.metrics.movies} movies • ${analysis.metrics.series} series`}
              accent="emerald"
            />
            <StatCard
              label="Tracked Issues"
              value={analysis.metrics.continuityIssues}
              hint="Continuity audit points"
              accent="amber"
            />
          </div>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="cv-card p-5">
              <h2 className="font-display text-base font-semibold text-white">Character Hub Centrality</h2>
              <p className="text-xs text-slate-400">Weighted by appearances & cross-entity graph connections</p>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.charts.characterCentrality} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                    <YAxis dataKey="name" type="category" width={115} stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f1322', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                    />
                    <Bar dataKey="hubScore" name="Hub Score" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cv-card p-5">
              <h2 className="font-display text-base font-semibold text-white">Release vs Chronology Order</h2>
              <p className="text-xs text-slate-400">Divergence reveals prequels, flashbacks, and non-linear expansion</p>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analysis.charts.timelineDisplacement}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="title" stroke="#94a3b8" fontSize={10} hide />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f1322', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="releaseOrder" name="Release #" stroke="#38bdf8" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="chronologyOrder" name="Chrono #" stroke="#a855f7" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="cv-card p-5">
              <h2 className="font-display text-base font-semibold text-white">Connection Type Breakdown</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.charts.relationDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="type" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f1322', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" name="Edges" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cv-card space-y-4 p-5">
              <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Structural Narrative Diagnosis
              </h2>
              <p className="text-xs leading-relaxed text-slate-300">{analysis.narrativeBreakdown.standaloneToConnected}</p>
              <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
                <strong className="text-white">Continuity Health:</strong> {analysis.narrativeBreakdown.continuityHealth}
              </p>
              <div>
                <div className="text-xs font-semibold text-slate-300">Observed Structural Techniques</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(analysis.narrativeBreakdown.techniques || []).map((t) => (
                    <span key={t} className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs text-violet-200">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Analysis uses structural metadata only — never copyrighted scripts, scenes, or dialogue.
              </p>
            </div>
          </section>

          <section className="cv-card p-6">
            <h2 className="font-display flex items-center gap-2 text-base font-semibold text-white">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              General Storytelling Lessons for Original Creators
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {analysis.creatorLessons.map((lesson) => (
                <div key={lesson.title} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
                  <h3 className="text-sm font-semibold text-white">{lesson.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{lesson.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
