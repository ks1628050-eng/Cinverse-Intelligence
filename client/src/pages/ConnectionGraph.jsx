import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ExternalLink, Info } from 'lucide-react';
import { api, getApiError } from '../api/client.js';
import UniverseGraphCanvas from '../components/UniverseGraphCanvas.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

const NODE_TYPE_OPTIONS = [
  { id: 'movie', label: 'Movies' },
  { id: 'series', label: 'Series' },
  { id: 'event', label: 'Events' },
  { id: 'character', label: 'Characters' },
];

export default function ConnectionGraph() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [universes, setUniverses] = useState([]);
  const [universe, setUniverse] = useState(searchParams.get('universe') || 'mcu');
  const [enabledTypes, setEnabledTypes] = useState(['movie', 'series', 'event', 'character']);
  const [includeHypothetical, setIncludeHypothetical] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/universes').then((r) => setUniverses(r.data.universes || [])).catch(() => {});
  }, []);

  async function loadGraph() {
    setLoading(true);
    setError('');
    setSelectedNode(null);
    setSelectedEdge(null);
    try {
      const res = await api.get(`/universes/${universe}/graph`, {
        params: {
          includeHypothetical,
          nodeTypes: enabledTypes.join(','),
        },
      });
      setGraph(res.data);
    } catch (err) {
      setError(getApiError(err, 'Could not load connection graph.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGraph();
  }, [universe, enabledTypes, includeHypothetical]);

  function toggleType(typeId) {
    setEnabledTypes((prev) =>
      prev.includes(typeId) ? (prev.length > 1 ? prev.filter((t) => t !== typeId) : prev) : [...prev, typeId]
    );
  }

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return graph;
    const matchedNodes = graph.nodes.filter((n) =>
      `${n.label} ${n.subtitle || ''}`.toLowerCase().includes(q)
    );
    const ids = new Set(matchedNodes.map((n) => n.id));
    // Include 1-hop neighbors so graph stays legible
    const edges = graph.edges.filter((e) => ids.has(e.source) || ids.has(e.target));
    for (const e of edges) {
      ids.add(e.source);
      ids.add(e.target);
    }
    return {
      nodes: graph.nodes.filter((n) => ids.has(n.id)),
      edges,
    };
  }, [graph, searchTerm]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Universe Connection Graph</h1>
          <p className="mt-1 text-sm text-slate-400">
            Interactive node-and-edge map built exclusively from verified or explicitly labeled hypothetical records.
          </p>
        </div>
        <select
          value={universe}
          onChange={(e) => {
            setUniverse(e.target.value);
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

      {/* Filter Toolbar */}
      <div className="cv-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {NODE_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleType(opt.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                enabledTypes.includes(opt.id)
                  ? 'border-violet-500/60 bg-violet-500/20 text-white'
                  : 'border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <label className="ml-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={includeHypothetical}
              onChange={(e) => setIncludeHypothetical(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-violet-500"
            />
            Show hypothetical
          </label>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search node..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadGraph} />}

      <div className="grid gap-5 xl:grid-cols-4">
        <div className="xl:col-span-3">
          {loading ? (
            <LoadingState label="Building interactive connection graph..." />
          ) : (
            <UniverseGraphCanvas
              rawNodes={filtered.nodes}
              rawEdges={filtered.edges}
              onSelectNode={(n) => {
                setSelectedNode(n);
                setSelectedEdge(null);
              }}
              onSelectEdge={(e) => {
                setSelectedEdge(e);
                setSelectedNode(null);
              }}
            />
          )}
          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
            <span>Nodes: {filtered.nodes.length}</span>
            <span>Edges: {filtered.edges.length}</span>
            <span className="text-sky-400">● Direct Sequel / Prequel</span>
            <span className="text-violet-400">● Crossover / Continuation</span>
            <span className="text-rose-400">● Post-Credit Anchor</span>
            <span className="text-amber-400">● Alternate Timeline</span>
          </div>
        </div>

        <aside className="cv-card flex flex-col p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Info className="h-4 w-4 text-sky-400" />
            Inspector
          </div>

          {!selectedNode && !selectedEdge && (
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Click any node or connecting edge on the canvas to inspect its canon status, description, and reference source.
            </p>
          )}

          {selectedNode && (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge value={selectedNode.type} />
                {selectedNode.meta?.verificationStatus && <StatusBadge value={selectedNode.meta.verificationStatus} />}
              </div>
              <h2 className="font-display text-lg font-bold text-white">{selectedNode.label}</h2>
              <p className="text-xs text-sky-300">{selectedNode.subtitle}</p>
              <p className="text-xs leading-relaxed text-slate-300">
                {selectedNode.meta?.synopsis || selectedNode.meta?.biography || selectedNode.meta?.description}
              </p>
              {selectedNode.meta?.inUniverseDate && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
                  <span className="text-slate-400">In-Universe Date: </span>
                  <span className="text-white">{selectedNode.meta.inUniverseDate}</span>
                </div>
              )}
              {selectedNode.meta?.sources?.[0]?.url && (
                <a
                  href={selectedNode.meta.sources[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
                >
                  {selectedNode.meta.sources[0].label} <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}

          {selectedEdge && (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge value={selectedEdge.isHypothetical ? 'hypothetical' : selectedEdge.canonStatus} />
                <StatusBadge value={selectedEdge.verificationStatus} />
              </div>
              <h2 className="font-display text-base font-bold text-white capitalize">{selectedEdge.label}</h2>
              <p className="text-xs leading-relaxed text-slate-300">{selectedEdge.description}</p>
              {selectedEdge.sources?.[0]?.url && (
                <a
                  href={selectedEdge.sources[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
                >
                  {selectedEdge.sources[0].label} <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
