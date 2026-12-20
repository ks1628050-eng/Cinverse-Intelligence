import React, { useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const NODE_COLORS = {
  movie: { bg: '#131d3a', border: '#3b82f6', tag: 'MOVIE', text: '#93c5fd' },
  series: { bg: '#1b1436', border: '#8b5cf6', tag: 'SERIES', text: '#c4b5fd' },
  character: { bg: '#0f262c', border: '#14b8a6', tag: 'CHARACTER', text: '#5eead4' },
  event: { bg: '#2a1829', border: '#ec4899', tag: 'EVENT', text: '#f9a8d4' },
  location: { bg: '#261e12', border: '#f59e0b', tag: 'LOCATION', text: '#fcd34d' },
  story_arc: { bg: '#1c1933', border: '#6366f1', tag: 'ARC', text: '#a5b4fc' },
};

const EDGE_COLORS = {
  direct_sequel: '#38bdf8',
  prequel: '#60a5fa',
  crossover: '#a855f7',
  post_credit_link: '#f43f5e',
  shared_event: '#ec4899',
  storyline_continuation: '#818cf8',
  alternate_timeline: '#f59e0b',
  character_appearance: '#14b8a6',
  mentor: '#22c55e',
  rival: '#fb7185',
  family: '#f472b6',
  ally: '#34d399',
};

export default function UniverseGraphCanvas({
  rawNodes = [],
  rawEdges = [],
  onSelectNode = () => {},
  onSelectEdge = () => {},
  heightClass = 'h-[580px]',
}) {
  const initialNodes = useMemo(
    () =>
      rawNodes.map((n) => {
        const theme = NODE_COLORS[n.type] || NODE_COLORS.movie;
        return {
          id: n.id,
          position: n.position || { x: 0, y: 0 },
          data: {
            raw: n,
            label: (
              <div className="min-w-[200px] text-left">
                <div className="text-[10px] font-bold tracking-[0.14em]" style={{ color: theme.text }}>
                  {theme.tag}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-white">{n.label}</div>
                {n.subtitle && <div className="mt-0.5 text-[10px] text-slate-400">{n.subtitle}</div>}
              </div>
            ),
          },
          style: {
            background: theme.bg,
            border: `1.5px solid ${theme.border}`,
            borderRadius: '12px',
            padding: '10px 12px',
            boxShadow: '0 8px 24px -10px rgba(0,0,0,0.65)',
          },
        };
      }),
    [rawNodes]
  );

  const initialEdges = useMemo(
    () =>
      rawEdges.map((e) => {
        const color = e.isHypothetical ? '#e879f9' : EDGE_COLORS[e.relationType] || '#64748b';
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          data: { raw: e },
          animated: e.relationType === 'alternate_timeline' || e.relationType === 'post_credit_link',
          style: {
            stroke: color,
            strokeWidth: 2,
            strokeDasharray: e.isHypothetical ? '6 4' : undefined,
          },
          labelStyle: { fill: '#cbd5e1', fontSize: 10, fontWeight: 500 },
          labelBgStyle: { fill: '#0b0e18', fillOpacity: 0.9 },
          labelBgPadding: [6, 3],
          labelBgBorderRadius: 6,
          markerEnd: { type: MarkerType.ArrowClosed, color },
        };
      }),
    [rawEdges]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);

  useEffect(() => {
    setEdges(initialEdges);
  }, [initialEdges, setEdges]);

  return (
    <div className={`${heightClass} w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#080a12]`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_e, node) => onSelectNode(node.data?.raw || null)}
        onEdgeClick={(_e, edge) => onSelectEdge(edge.data?.raw || null)}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        colorMode="dark"
      >
        <Background color="#1e293b" gap={22} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const type = node.data?.raw?.type;
            return NODE_COLORS[type]?.border || '#64748b';
          }}
          maskColor="rgba(7,8,13,0.75)"
          style={{ background: '#0d101b' }}
        />
      </ReactFlow>
    </div>
  );
}
