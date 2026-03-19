"use client";

import type { FilterState, NodeType, Sector, Confidence } from "@/types/graph";
import { sectorColor } from "@/lib/graph-utils";

interface Props {
  filters: FilterState;
  allRelationships: string[];
  onChange: (next: FilterState) => void;
}

function toggle<T>(arr: T[], val: T): T[] {
  return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
}

const NODE_TYPES: NodeType[] = ["company", "institution", "person"];
const SECTORS: Sector[] = ["AI", "Advanced Manufacturing", "Both", "Other"];
const CONFIDENCE_LEVELS: Confidence[] = ["confirmed", "high", "medium", "low"];

const nodeTypeIcon: Record<NodeType, string> = {
  company: "●",
  institution: "◆",
  person: "▲",
};

const confidenceColor: Record<Confidence, string> = {
  confirmed: "#22c55e",
  high: "#3b82f6",
  medium: "#f59e0b",
  low: "#ef4444",
};

export default function FilterPanel({ filters, allRelationships, onChange }: Props) {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-700 flex flex-col overflow-y-auto p-4 gap-6 text-sm text-slate-200 shrink-0">
      <h2 className="text-base font-semibold text-white tracking-wide">Filters</h2>

      {/* Node Type */}
      <section>
        <p className="text-xs font-medium text-slate-400 uppercase mb-2">Node Type</p>
        <div className="flex flex-col gap-1">
          {NODE_TYPES.map((t) => (
            <label key={t} className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                className="accent-blue-500"
                checked={filters.nodeTypes.includes(t)}
                onChange={() => onChange({ ...filters, nodeTypes: toggle(filters.nodeTypes, t) })}
              />
              <span className="text-slate-300">{nodeTypeIcon[t]}</span>
              <span className="capitalize">{t}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Sector */}
      <section>
        <p className="text-xs font-medium text-slate-400 uppercase mb-2">Sector</p>
        <div className="flex flex-col gap-1">
          {SECTORS.map((s) => (
            <label key={s} className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                className="accent-blue-500"
                checked={filters.sectors.includes(s)}
                onChange={() => onChange({ ...filters, sectors: toggle(filters.sectors, s) })}
              />
              <span
                className="inline-block w-3 h-3 rounded-full shrink-0"
                style={{ background: sectorColor[s] }}
              />
              <span>{s}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Relationship */}
      <section>
        <p className="text-xs font-medium text-slate-400 uppercase mb-2">Relationship</p>
        <div className="flex flex-col gap-1">
          {allRelationships.map((r) => (
            <label key={r} className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                className="accent-blue-500"
                checked={filters.relationships.includes(r)}
                onChange={() => onChange({ ...filters, relationships: toggle(filters.relationships, r) })}
              />
              <span className="capitalize">{r.replace(/_/g, " ")}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Confidence */}
      <section>
        <p className="text-xs font-medium text-slate-400 uppercase mb-2">Confidence</p>
        <div className="flex flex-col gap-1">
          {CONFIDENCE_LEVELS.map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                className="accent-blue-500"
                checked={filters.confidenceLevels.includes(c)}
                onChange={() => onChange({ ...filters, confidenceLevels: toggle(filters.confidenceLevels, c) })}
              />
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ background: confidenceColor[c] }}
              />
              <span className="capitalize">{c}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Legend */}
      <section className="mt-auto pt-4 border-t border-slate-700">
        <p className="text-xs font-medium text-slate-400 uppercase mb-2">Shape Legend</p>
        <div className="flex flex-col gap-1 text-xs text-slate-400">
          <span>● Circle = Company</span>
          <span>◆ Diamond = Institution</span>
          <span>▲ Triangle = Person</span>
        </div>
        <p className="text-xs font-medium text-slate-400 uppercase mb-2 mt-3">Glow = Recent Funding</p>
        <p className="text-xs font-medium text-slate-400 uppercase mb-1 mt-2">Edges</p>
        <div className="flex flex-col gap-1 text-xs text-slate-400">
          <span>── Solid = Public</span>
          <span>╌ Dashed = Private</span>
        </div>
      </section>
    </aside>
  );
}
