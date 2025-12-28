
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { WordAnalysis } from '../types';

interface CollocationGraphProps {
  data: WordAnalysis;
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
}

const CollocationGraph: React.FC<CollocationGraphProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    const width = 800;
    const height = 400;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const nodes: Node[] = [
      { id: data.word, group: 1 },
      ...data.collocations.map(c => ({ id: c.phrase, group: 2 }))
    ];

    const links: Link[] = data.collocations.map(c => ({
      source: data.word,
      target: c.phrase,
      value: 1
    }));

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", "#94a3b8")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", d => Math.sqrt(d.value) * 2);

    const node = svg.append("g")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<any, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    node.append("circle")
      .attr("r", d => d.group === 1 ? 12 : 8)
      .attr("fill", d => d.group === 1 ? "#3b82f6" : "#10b981");

    node.append("text")
      .text(d => d.id)
      .attr("x", 12)
      .attr("y", 4)
      .style("font-size", "12px")
      .style("font-weight", "500")
      .style("fill", "#1e293b");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

  }, [data]);

  return (
    <div className="w-full h-full overflow-hidden flex justify-center items-center bg-white rounded-xl shadow-inner border border-slate-100">
      <svg ref={svgRef} viewBox="0 0 800 400" className="w-full h-full max-h-[400px]" />
    </div>
  );
};

export default CollocationGraph;
