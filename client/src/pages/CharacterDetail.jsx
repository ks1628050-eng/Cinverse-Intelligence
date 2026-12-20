import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import UniverseGraphCanvas from '../components/UniverseGraphCanvas.jsx';

export default function CharacterDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/characters/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getApiError(err, 'Failed to load character.')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorBanner message={error} />;
  if (!data) return null;

  const { character, universe, relatedTitles, relatedEvents, relationships } = data;

  // Build local ego-network graph around this character
  const nodeMap = new Map();
  nodeMap.set(character.id, {
    id: character.id,
    type: 'character',
    label: character.name,
    subtitle: character.alias || character.role,
    position: { x: 260, y: 180 },
  });

  const graphEdges = relationships.map((r, idx) => {
    const otherId = r.sourceId === character.id ? r.targetId : r.sourceId;
    const otherType = r.sourceId === character.id ? r.targetType : r.sourceType;
    const otherLabel = r.sourceId === character.id ? r.targetLabel : r.sourceLabel;
    if (!nodeMap.has(otherId)) {
      const angle = (idx / Math.max(1, relationships.length)) * Math.PI * 2;
      nodeMap.set(otherId, {
        id: otherId,
        type: otherType,
        label: otherLabel,
        subtitle: otherType,
        position: {
          x: Math.round(260 + Math.cos(angle) * 280),
          y: Math.round(180 + Math.sin(angle) * 160),
        },
      });
    }
    return {
      id: r.id,
      source: r.sourceId,
      target: r.targetId,
      relationType: r.relationType,
      label: r.relationType.replaceAll('_', ' '),
      description: r.description,
      isHypothetical: r.isHypothetical,
    };
  });

  return (
    <div className="space-y-6">
      <Link to="/characters" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Characters
      </Link>

      <section className="cv-card p-6">
        <div className="flex flex-wrap items-start gap-5">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-xl"
            style={{ background: character.avatarAccent || '#7c3aed' }}
          >
            {character.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {universe && (
                <Link to={`/universes/${universe.slug}`} className="text-xs font-medium text-sky-400 hover:underline">
                  {universe.name}
                </Link>
              )}
              <StatusBadge value={character.canonStatus} />
              <StatusBadge value={character.verificationStatus} />
            </div>
            <h1 className="font-display mt-1.5 text-3xl font-bold text-white">{character.name}</h1>
            <p className="text-sm text-violet-300">
              {character.alias ? `${character.alias} • ` : ''}
              {character.role} • {character.status}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">{character.biography}</p>
            <p className="mt-2 text-xs text-slate-400">
              First appearance: <span className="text-slate-200">{character.firstAppearance}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cv-card p-5">
          <h2 className="font-display text-base font-semibold text-white">Character Development Arc</h2>
          <ol className="mt-3 space-y-2">
            {(character.developmentArc || []).map((stage, i) => (
              <li key={stage} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-[11px] font-bold text-violet-300">
                  {i + 1}
                </span>
                {stage}
              </li>
            ))}
          </ol>

          <h3 className="font-display mt-6 text-sm font-semibold text-white">Appearances</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {(character.appearances || []).map((app) => (
              <span key={app} className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300">
                {app}
              </span>
            ))}
          </div>
          {character.crossFranchiseLinks?.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              Cross-franchise note: {character.crossFranchiseLinks.join(' ')}
            </div>
          )}
        </div>

        <div className="cv-card p-5">
          <h2 className="font-display text-base font-semibold text-white">Key Events & Related Titles</h2>
          <div className="mt-3 space-y-2.5">
            {relatedEvents.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{ev.title}</span>
                  <span className="text-sky-300">{ev.inUniverseDate}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{ev.description}</p>
              </div>
            ))}
            {relatedTitles.length === 0 && relatedEvents.length === 0 && (
              <p className="text-xs text-slate-500">No linked events stored yet.</p>
            )}
          </div>

          {character.sources?.length > 0 && (
            <div className="mt-5 border-t border-slate-800 pt-3">
              {character.sources.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
                >
                  {s.label} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="cv-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">Character Relationship Graph</h2>
            <p className="text-xs text-slate-400">Drag nodes to explore verified direct connections.</p>
          </div>
          {universe && (
            <Link to={`/graph?universe=${universe.slug}`} className="text-xs text-violet-400 hover:text-violet-300">
              Open full universe graph →
            </Link>
          )}
        </div>
        <UniverseGraphCanvas rawNodes={Array.from(nodeMap.values())} rawEdges={graphEdges} heightClass="h-[420px]" />
      </section>
    </div>
  );
}
