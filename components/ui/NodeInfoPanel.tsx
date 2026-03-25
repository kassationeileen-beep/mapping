"use client";

import React from "react";
import type { GraphNode, GraphEdge } from "@/types/graph";
import { getNodeColor } from "@/lib/graph-utils";

interface Props {
  node: GraphNode;
  edges: GraphEdge[];
  allNodes: GraphNode[];
  onClose: () => void;
}

export default function NodeInfoPanel({ node, edges, allNodes, onClose }: Props) {
  const color = getNodeColor(node.sector);
  const nodeById = new Map(allNodes.map((n) => [n.id, n]));

  const connected = edges
    .filter((e) => {
      const srcId = typeof e.source === "string" ? e.source : (e.source as GraphNode).id;
      const tgtId = typeof e.target === "string" ? e.target : (e.target as GraphNode).id;
      return srcId === node.id || tgtId === node.id;
    })
    .map((e) => {
      const srcId = typeof e.source === "string" ? e.source : (e.source as GraphNode).id;
      const tgtId = typeof e.target === "string" ? e.target : (e.target as GraphNode).id;
      const otherId = srcId === node.id ? tgtId : srcId;
      const direction = srcId === node.id ? "→" : "←";
      return { edge: e, other: nodeById.get(otherId), direction };
    });

  return (
    <div className="w-72 bg-slate-900 border-l border-slate-700 flex flex-col overflow-y-auto p-4 text-sm text-slate-200 shrink-0">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
          <h3 className="font-semibold text-white text-base leading-tight">{node.name}</h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white ml-2 shrink-0">✕</button>
      </div>

      <dl className="grid grid-cols-2 gap-x-2 gap-y-1 mb-4 text-xs">
        {[
          ["Type", node.type],
          ["Stage", node.stage || "—"],
          ["Funding", node.total_funding || "—"],
          ["Last Funded", node.last_funding_date || "—"],
          ["City", node.city || "—"],
        ].map(([label, value]) => (
          <React.Fragment key={label}>
            <dt className="text-slate-400 font-medium">{label}</dt>
            <dd className="text-slate-200 capitalize">{value}</dd>
          </React.Fragment>
        ))}
      </dl>

      {node.sectors.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-medium text-slate-400 mb-1.5">Sectors</p>
          <div className="flex flex-wrap gap-1">
            {node.sectors.map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
                style={{ background: getNodeColor(s) + "99" }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {node.notes && (
        <p className="text-xs text-slate-400 mb-4 leading-relaxed border-t border-slate-700 pt-3">{node.notes}</p>
      )}

      {connected.length > 0 && (
        <div className="border-t border-slate-700 pt-3">
          <p className="text-xs font-medium text-slate-400 uppercase mb-2">Connections ({connected.length})</p>
          <ul className="flex flex-col gap-1.5">
            {connected.map(({ edge, other, direction }) => (
              <li key={edge.id} className="flex items-start gap-1.5 text-xs">
                <span className="text-slate-500 shrink-0 mt-0.5">{direction}</span>
                <div>
                  <span className="text-slate-200 font-medium">{other?.name ?? "Unknown"}</span>
                  <span className="text-slate-500 ml-1">({edge.relationship.replace(/_/g, " ")})</span>
                  {edge.visibility === "private" && (
                    <span className="ml-1 text-amber-500 text-xs">🔒</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
