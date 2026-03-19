import type { SimulationNodeDatum, SimulationLinkDatum } from "d3";

export type NodeType = "company" | "institution" | "person";
export type Sector = "AI" | "Advanced Manufacturing" | "Both" | "Other";
export type Visibility = "public" | "private";
export type Confidence = "confirmed" | "high" | "medium" | "low";

export interface RawNode {
  id: string;
  name: string;
  type: NodeType;
  sector: Sector;
  stage: string;
  total_funding: string;
  last_funding_date: string;
  city: string;
  notes: string;
}

export interface RawEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  confidence: Confidence;
  visibility: Visibility;
  notes: string;
}

export interface GraphNode extends SimulationNodeDatum {
  id: string;
  name: string;
  type: NodeType;
  sector: Sector;
  stage: string;
  total_funding: string;
  last_funding_date: string;
  city: string;
  notes: string;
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
