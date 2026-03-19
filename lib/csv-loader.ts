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

  const nodes: GraphNode[] = rawNodes.map((n) => ({
    ...n,
    x: undefined,
    y: undefined,
    vx: undefined,
    vy: undefined,
  }));

  const edges: GraphEdge[] = rawEdges.map((e) => ({ ...e }));

  return { nodes, edges };
}
