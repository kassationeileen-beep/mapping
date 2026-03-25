"use client";

import type { GraphNode } from "@/types/graph";
import { getNodeColor } from "@/lib/graph-utils";

interface Props {
  node: GraphNode;
  x: number;
  y: number;
  containerWidth: number;
}

export default function Tooltip({ node, x, y, containerWidth }: Props) {
  const TOOLTIP_W = 240;
  const left = x + 16 + TOOLTIP_W > containerWidth ? x - TOOLTIP_W - 8 : x + 16;
  const top = y + 10;

  const color = getNodeColor(node.sectors[0] ?? "");

  return (
    <div
      className="absolute z-50 pointer-events-none bg-slate-800 border border-slate-600 rounded-lg shadow-xl p-3 text-xs text-slate-200"
      style={{ left, top, width: TOOLTIP_W }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span
          className="inline-block w-3 h-3 rounded-full shrink-0"
          style={{ background: color }}
        />
        <span className="font-semibold text-white text-sm truncate">{node.name}</span>
      </div>
      {node.sectors.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {node.sectors.map((s) => (
            <span
              key={s}
              className="px-1.5 py-0.5 rounded-full text-[10px] font-medium text-white"
              style={{ background: getNodeColor(s) + "99" }}
            >
              {s}
            </span>
          ))}
        </div>
      )}
      <table className="w-full border-collapse">
        <tbody>
          {[
            ["Type", node.type],
            ["Stage", node.stage || "—"],
            ["Total Funding", node.total_funding || "—"],
            ["Last Funded", node.last_funding_date || "—"],
            ["City", node.city || "—"],
          ].map(([label, value]) => (
            <tr key={label} className="border-b border-slate-700 last:border-0">
              <td className="py-0.5 pr-2 text-slate-400 font-medium whitespace-nowrap">{label}</td>
              <td className="py-0.5 text-slate-200 capitalize">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {node.notes && (
        <p className="mt-2 text-slate-400 leading-snug">{node.notes}</p>
      )}
    </div>
  );
}
