"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { loadGraphData } from "@/lib/csv-loader";
import FilterPanel from "@/components/ui/FilterPanel";
import Tooltip from "@/components/ui/Tooltip";
import NodeInfoPanel from "@/components/ui/NodeInfoPanel";
import type { GraphNode, GraphEdge, FilterState } from "@/types/graph";

// Load ForceGraph client-side only (D3 needs browser APIs)
const ForceGraph = dynamic(() => import("@/components/graph/ForceGraph"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center text-slate-400">
      Loading graph…
    </div>
  ),
});

const DEFAULT_FILTERS: FilterState = {
  nodeTypes: ["company", "institution", "person"],
  sectors: [],
  relationships: [],
  confidenceLevels: ["confirmed", "high", "medium", "low"],
};

function GraphPageInner() {
  const searchParams = useSearchParams();
  const showPrivate = searchParams.get("private") === "true";

  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tooltip, setTooltip] = useState<{ node: GraphNode; x: number; y: number } | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(900);

  useEffect(() => {
    loadGraphData()
      .then(({ nodes, edges }) => {
        setNodes(nodes);
        setEdges(edges);
        const rels = [...new Set(edges.map((e) => e.relationship))];
        const secs = [...new Set(nodes.map((n) => n.sector as string).filter(Boolean))];
        setFilters((f) => ({ ...f, relationships: rels, sectors: secs }));
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => {
      setContainerWidth(containerRef.current?.clientWidth ?? 900);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const allRelationships = [...new Set(edges.map((e) => e.relationship))];
  const allSectors = [...new Set(nodes.map((n) => n.sector as string).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 text-slate-400">
        Loading graph data…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950 text-red-400">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full">
      <FilterPanel
        filters={filters}
        allRelationships={allRelationships}
        allSectors={allSectors}
        onChange={setFilters}
      />

      {/* Main graph area */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden">
        {showPrivate && (
          <div className="absolute top-3 left-3 z-10 bg-amber-500/20 border border-amber-500 text-amber-300 text-xs rounded px-2 py-1">
            🔒 Private mode — dashed edges visible
          </div>
        )}

        <ForceGraph
          nodes={nodes}
          edges={edges}
          filters={filters}
          showPrivate={showPrivate}
          onNodeClick={(n) => {
            setSelectedNode(n);
            setTooltip(null);
          }}
          onNodeHover={(n, x, y) => {
            if (n) setTooltip({ node: n, x, y });
            else setTooltip(null);
          }}
        />

        {tooltip && !selectedNode && (
          <Tooltip
            node={tooltip.node}
            x={tooltip.x}
            y={tooltip.y}
            containerWidth={containerWidth}
          />
        )}
      </div>

      {selectedNode && (
        <NodeInfoPanel
          node={selectedNode}
          edges={edges}
          allNodes={nodes}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </div>
  );
}

export default function GraphPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center bg-slate-950 text-slate-400">
          Loading…
        </div>
      }
    >
      <GraphPageInner />
    </Suspense>
  );
}
