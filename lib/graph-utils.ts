import type { Sector, NodeType } from "@/types/graph";

// Color by sector
export const sectorColor: Record<Sector, string> = {
  AI: "#3b82f6",                // blue-500
  "Advanced Manufacturing": "#f97316", // orange-500
  Both: "#a855f7",              // purple-500
  Other: "#6b7280",             // gray-500
};

export function getNodeColor(sector: Sector): string {
  return sectorColor[sector] ?? sectorColor.Other;
}

/**
 * Returns opacity [0.2, 1.0] and glow radius based on last_funding_date.
 * - Within 6 months  → opacity 1.0, glow 20
 * - 6–24 months      → linear fade
 * - > 24 months      → opacity 0.25, glow 2
 * - No date          → opacity 0.6, glow 0
 */
export function getFundingStyle(last_funding_date: string): {
  opacity: number;
  glowRadius: number;
} {
  if (!last_funding_date) return { opacity: 0.6, glowRadius: 0 };

  const funded = new Date(last_funding_date).getTime();
  if (isNaN(funded)) return { opacity: 0.6, glowRadius: 0 };

  const now = Date.now();
  const monthsAgo = (now - funded) / (1000 * 60 * 60 * 24 * 30);

  if (monthsAgo <= 6) return { opacity: 1.0, glowRadius: 20 };
  if (monthsAgo >= 24) return { opacity: 0.25, glowRadius: 2 };

  const t = (monthsAgo - 6) / 18; // 0→1 over 6..24 months
  return {
    opacity: 1.0 - t * 0.75,
    glowRadius: 20 - t * 18,
  };
}

export function diamond(r: number): string {
  const s = r * 1.3;
  return `M 0,${-s} L ${s},0 L 0,${s} L ${-s},0 Z`;
}

export function triangle(r: number): string {
  const h = r * 1.4;
  return `M 0,${-h} L ${h},${h * 0.7} L ${-h},${h * 0.7} Z`;
}

export function nodeRadius(_type: NodeType): number {
  return 14;
}
