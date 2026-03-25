import type { SimulationNodeDatum, SimulationLinkDatum } from "d3";

export type NodeType = "company" | "institution" | "person";
export type Sector = string;
export type Visibility = "public" | "private";
export type Confidence = "confirmed" | "high" | "medium" | "low";

export interface RawNode {
  id: string;
  name: string;
  type: NodeType;
  sector: string; // raw CSV string, e.g. "先进制造 / AI" — parsed into sectors[] by the loader
  stage: string;
  total_funding: string;
  last_funding_date: string;
  city: string;
  notes: string;
  // allow extra columns from the real CSV without breaking the type
  [key: string]: string;
}

/** Raw edge row — id is optional (auto-generated if absent) */
export interface RawEdge {
  id?: string;
  // ID-based refs (old format)
  source?: string;
  target?: string;
  // Name-based refs (new format)
  from_name?: string;
  to_name?: string;
  relationship: string;
  year?: string;
  confidence: Confidence;
  visibility: Visibility;
  notes: string;
  [key: string]: string | undefined;
}

export interface GraphNode extends SimulationNodeDatum {
  id: string;
  name: string;
  english_name?: string;
  type: NodeType;
  sectors: string[]; // parsed from CSV "sector" column, split on " / "
  stage: string;
  total_funding: string;
  last_funding_date: string;
  city: string;
  notes: string;
  [key: string]: unknown;
}

export interface GraphEdge extends SimulationLinkDatum<GraphNode> {
  id: string;
  source: string | GraphNode;
  target: string | GraphNode;
  relationship: string;
  confidence: Confidence;
  visibility: Visibility;
  notes: string;
}

export interface FilterState {
  nodeTypes: NodeType[];
  sectors: Sector[];
  relationships: string[];
  confidenceLevels: Confidence[];
}
