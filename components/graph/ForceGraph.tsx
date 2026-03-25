"use client";

import { useEffect, useRef, useCallback, useState, useMemo } from "react";
import * as d3 from "d3";
import type { GraphNode, GraphEdge, FilterState } from "@/types/graph";
import {
  getNodeColor,
  getFundingStyle,
  nodeRadius,
  diamond,
  triangle,
} from "@/lib/graph-utils";

interface Props {
  nodes: GraphNode[];
  edges: GraphEdge[];
  filters: FilterState;
  showPrivate: boolean;
  onNodeClick: (node: GraphNode | null) => void;
  onNodeHover: (node: GraphNode | null, x: number, y: number) => void;
}

export default function ForceGraph({
  nodes,
  edges,
  filters,
  showPrivate,
  onNodeClick,
  onNodeHover,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphEdge> | null>(null);
  const [svgSize, setSvgSize] = useState<{ w: number; h: number } | null>(null);

  // Wait for SVG to have real dimensions before building
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setSvgSize({ w, h });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Derive filtered sets — memoized so buildGraph callback is stable across unrelated re-renders
  const filteredNodes = useMemo(
    () =>
      nodes.filter(
        (n) =>
          filters.nodeTypes.includes(n.type) &&
        (filters.sectors.length === 0 || n.sectors.some((s) => filters.sectors.includes(s)))
      ),
    [nodes, filters.nodeTypes, filters.sectors]
  );

  const filteredEdges = useMemo(() => {
    const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));
    return edges.filter((e) => {
      const srcId = typeof e.source === "string" ? e.source : (e.source as GraphNode).id;
      const tgtId = typeof e.target === "string" ? e.target : (e.target as GraphNode).id;
      if (!filteredNodeIds.has(srcId) || !filteredNodeIds.has(tgtId)) return false;
      if (e.visibility === "private" && !showPrivate) return false;
      if (!filters.relationships.includes(e.relationship)) return false;
      if (!filters.confidenceLevels.includes(e.confidence)) return false;
      return true;
    });
  }, [filteredNodes, edges, showPrivate, filters.relationships, filters.confidenceLevels]);

  const buildGraph = useCallback((w: number, h: number) => {
    const svg = d3.select(svgRef.current!);
    svg.selectAll("*").remove();

    const width = w;
    const height = h;

    // Defs for glow filters and arrow markers
    const defs = svg.append("defs");

    // Create one filter per glow intensity level (we bucket 0-20)
    ["glow-high", "glow-med", "glow-low"].forEach((id, i) => {
      const stdDev = [12, 5, 2][i];
      const filter = defs.append("filter").attr("id", id).attr("x", "-50%").attr("y", "-50%").attr("width", "200%").attr("height", "200%");
      filter.append("feGaussianBlur").attr("in", "SourceGraphic").attr("stdDeviation", stdDev).attr("result", "blur");
      filter.append("feMerge").selectAll("feMergeNode").data(["blur", "SourceGraphic"]).enter().append("feMergeNode").attr("in", (d) => d);
    });

    // Arrow marker
    defs.append("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 26)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#64748b");

    // Zoom layer
    const g = svg.append("g");
    svg.call(
      d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.15, 4])
        .on("zoom", (event) => g.attr("transform", event.transform))
    );

    // Click background to reset
    svg.on("click", (event) => {
      if (event.target === svgRef.current) {
        resetHighlight();
        onNodeClick(null);
      }
    });

    // Clone node/edge data so D3 can mutate positions
    const nodeData: GraphNode[] = filteredNodes.map((n) => ({ ...n }));
    const nodeById = new Map(nodeData.map((n) => [n.id, n]));

    const edgeData: GraphEdge[] = filteredEdges.map((e) => ({
      ...e,
      source: nodeById.get(typeof e.source === "string" ? e.source : (e.source as GraphNode).id) ?? e.source,
      target: nodeById.get(typeof e.target === "string" ? e.target : (e.target as GraphNode).id) ?? e.target,
    }));

    // Edges
    const link = g.append("g").attr("class", "links")
      .selectAll<SVGLineElement, GraphEdge>("line")
      .data(edgeData)
      .enter()
      .append("line")
      .attr("stroke", "#64748b")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", (d) => d.visibility === "private" ? "6,4" : null)
      .attr("stroke-opacity", 0.55)
      .attr("marker-end", "url(#arrow)");

    // Edge labels (relationship type)
    const edgeLabel = g.append("g").attr("class", "edge-labels")
      .selectAll<SVGTextElement, GraphEdge>("text")
      .data(edgeData)
      .enter()
      .append("text")
      .attr("font-size", 9)
      .attr("fill", "#94a3b8")
      .attr("text-anchor", "middle")
      .attr("dy", -4)
      .text((d) => d.relationship);

    // Nodes
    const node = g.append("g").attr("class", "nodes")
      .selectAll<SVGGElement, GraphNode>("g")
      .data(nodeData)
      .enter()
      .append("g")
      .attr("class", "node")
      .style("cursor", "pointer")
      .call(
        d3.drag<SVGGElement, GraphNode>()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      )
      .on("click", (event, d) => {
        event.stopPropagation();
        highlightNode(d, link, edgeLabel, node);
        onNodeClick(d);
      })
      .on("mouseenter", (event, d) => {
        const rect = svgRef.current!.getBoundingClientRect();
        onNodeHover(d, event.clientX - rect.left, event.clientY - rect.top);
      })
      .on("mouseleave", () => onNodeHover(null, 0, 0));

    // Render each node shape
    node.each(function (d) {
      const el = d3.select(this);
      const r = nodeRadius(d.type);
      const { opacity, glowRadius } = getFundingStyle(d.last_funding_date);
      const color = getNodeColor(d.sectors[0] ?? "");
      const glowFilter = glowRadius > 12 ? "url(#glow-high)" : glowRadius > 5 ? "url(#glow-med)" : glowRadius > 0 ? "url(#glow-low)" : null;

      const attrs = { fill: color, stroke: "#1e293b", "stroke-width": 1.5, opacity };

      if (d.type === "company") {
        el.append("circle").attr("r", r).attrs(attrs);
        if (glowFilter) {
          el.append("circle").attr("r", r).attr("fill", color).attr("opacity", opacity * 0.4).attr("filter", glowFilter).attr("stroke", "none");
        }
      } else if (d.type === "institution") {
        el.append("path").attr("d", diamond(r)).attrs(attrs);
        if (glowFilter) {
          el.append("path").attr("d", diamond(r)).attr("fill", color).attr("opacity", opacity * 0.4).attr("filter", glowFilter).attr("stroke", "none");
        }
      } else {
        el.append("path").attr("d", triangle(r)).attrs(attrs);
        if (glowFilter) {
          el.append("path").attr("d", triangle(r)).attr("fill", color).attr("opacity", opacity * 0.4).attr("filter", glowFilter).attr("stroke", "none");
        }
      }

      // Label
      el.append("text")
        .attr("dy", r + 13)
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .attr("fill", "#e2e8f0")
        .attr("paint-order", "stroke")
        .attr("stroke", "#0f172a")
        .attr("stroke-width", 3)
        .text(d.name);
    });

    // Simulation
    const simulation = d3.forceSimulation<GraphNode>(nodeData)
      .force("link", d3.forceLink<GraphNode, GraphEdge>(edgeData).id((d) => d.id).distance(120))
      .force("charge", d3.forceManyBody().strength(-350))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide(30));

    simulationRef.current = simulation;

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as GraphNode).x!)
        .attr("y1", (d) => (d.source as GraphNode).y!)
        .attr("x2", (d) => (d.target as GraphNode).x!)
        .attr("y2", (d) => (d.target as GraphNode).y!);

      edgeLabel
        .attr("x", (d) => ((d.source as GraphNode).x! + (d.target as GraphNode).x!) / 2)
        .attr("y", (d) => ((d.source as GraphNode).y! + (d.target as GraphNode).y!) / 2);

      node.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: d3.D3DragEvent<SVGGElement, GraphNode, GraphNode>, d: GraphNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    function dragged(event: d3.D3DragEvent<SVGGElement, GraphNode, GraphNode>, d: GraphNode) {
      d.fx = event.x;
      d.fy = event.y;
    }
    function dragended(event: d3.D3DragEvent<SVGGElement, GraphNode, GraphNode>, d: GraphNode) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    function highlightNode(
      clicked: GraphNode,
      links: d3.Selection<SVGLineElement, GraphEdge, SVGGElement, unknown>,
      labels: d3.Selection<SVGTextElement, GraphEdge, SVGGElement, unknown>,
      nodes: d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown>
    ) {
      const connectedNodeIds = new Set<string>([clicked.id]);
      const connectedEdgeIds = new Set<string>();

      edgeData.forEach((e) => {
        const srcId = (e.source as GraphNode).id;
        const tgtId = (e.target as GraphNode).id;
        if (srcId === clicked.id || tgtId === clicked.id) {
          connectedNodeIds.add(srcId);
          connectedNodeIds.add(tgtId);
          connectedEdgeIds.add(e.id);
        }
      });

      nodes.style("opacity", (d) => connectedNodeIds.has(d.id) ? 1 : 0.1);
      links.style("opacity", (d) => connectedEdgeIds.has(d.id) ? 1 : 0.05);
      labels.style("opacity", (d) => connectedEdgeIds.has(d.id) ? 1 : 0);
    }

    function resetHighlight() {
      g.selectAll<SVGGElement, GraphNode>(".node").style("opacity", 1);
      g.selectAll<SVGLineElement, GraphEdge>("line").style("opacity", 0.55);
      g.selectAll<SVGTextElement, GraphEdge>(".edge-labels text").style("opacity", 1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredNodes, filteredEdges, showPrivate]);

  useEffect(() => {
    if (!svgSize) return;
    buildGraph(svgSize.w, svgSize.h);
    return () => {
      simulationRef.current?.stop();
    };
  }, [buildGraph, svgSize]);

  return (
    <svg
      ref={svgRef}
      className="w-full h-full bg-slate-950 rounded-lg"
      style={{ minHeight: 500 }}
    />
  );
}

// D3 v7 supports .attrs() via selection-multi — polyfill here if not available
declare module "d3" {
  interface Selection<GElement, Datum, PElement, PDatum> {
    attrs(map: Record<string, unknown>): this;
  }
}
d3.selection.prototype.attrs = function (
  this: d3.Selection<Element, unknown, Element, unknown>,
  map: Record<string, unknown>
) {
  for (const [k, v] of Object.entries(map)) {
    this.attr(k, v as d3.ValueFn<Element, unknown, string | number | boolean | null>);
  }
  return this;
};
