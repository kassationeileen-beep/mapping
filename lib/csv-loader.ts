import Papa from "papaparse";
import type { RawNode, RawEdge, GraphNode, GraphEdge } from "@/types/graph";

async function fetchCsv<T>(path: string): Promise<T[]> {
  const res = await fetch(path);
  const text = await res.text();
  const result = Papa.parse<T>(text, { header: true, skipEmptyLines: true });
  return result.data;
}

export async function loadGraphData(): Promise<{
  nodes: GraphNode[];
  edges: GraphEdge[];
}> {
  const [rawNodes, rawEdges] = await Promise.all([
    fetchCsv<RawNode>("/data/nodes.csv"),
    fetchCsv<RawEdge>("/data/edges.csv"),
  ]);

  const nodeTypeMap: Record<string, GraphNode["type"]> = {
    公司: "company",
    人物: "person",
    机构: "institution",
    company: "company",
    person: "person",
    institution: "institution",
  };

  const nodes: GraphNode[] = rawNodes.map((n) => {
    // Split "先进制造 / AI" → ["先进制造", "AI"]. Use " / " (with spaces) so
    // slash-only tags like "AI/AR" are kept intact. Ignore "-" placeholder.
    const raw = n.sector?.trim() ?? "";
    const sectors = raw === "-" || raw === ""
      ? []
      : raw.split(" / ").map((s) => s.trim()).filter(Boolean);

    return {
      ...n,
      type: nodeTypeMap[n.type] ?? "company",
      sectors,
      x: undefined,
      y: undefined,
      vx: undefined,
      vy: undefined,
    };
  });

  const confidenceMap: Record<string, GraphEdge["confidence"]> = {
    高: "high",
    中: "medium",
    低: "low",
    confirmed: "confirmed",
    high: "high",
    medium: "medium",
    low: "low",
  };

  // Build lookup maps for name→id resolution
  const nameToId = new Map<string, string>();
  for (const n of nodes) {
    nameToId.set(n.name.trim(), n.id);
    // also index english_name if present
    if (n.english_name) nameToId.set(n.english_name.trim(), n.id);
  }

  const edges: GraphEdge[] = rawEdges
    .map((e, i) => {
      // Auto-generate id if missing
      const id = e.id?.trim() || `E${String(i + 1).padStart(3, "0")}`;

      // Resolve source/target — prefer from_name/to_name, fall back to source/target
      const srcName = (e.from_name ?? e.source ?? "").trim();
      const tgtName = (e.to_name ?? e.target ?? "").trim();

      const sourceId = nameToId.get(srcName) ?? srcName;
      const targetId = nameToId.get(tgtName) ?? tgtName;

      if (!sourceId || !targetId) return null;

      return {
        id,
        source: sourceId,
        target: targetId,
        relationship: e.relationship?.trim() ?? "",
        confidence: confidenceMap[e.confidence ?? ""] ?? "medium",
        visibility: e.visibility ?? "public",
        notes: e.notes ?? "",
      } as GraphEdge;
    })
    .filter((e): e is GraphEdge => e !== null);

  return { nodes, edges };
}
