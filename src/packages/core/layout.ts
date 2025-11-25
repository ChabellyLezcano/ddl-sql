import ELK from "elkjs/lib/elk.bundled.js";
import type { ElkNode } from "elkjs/lib/elk-api";
import type { Node, Edge } from "@xyflow/react";

type ElkChild = { id: string; x?: number; y?: number; width?: number; height?: number };
type ElkLayoutResult = { children?: ElkChild[] };

export async function layoutGraph(graph: { nodes: Node[]; edges: Edge[] }) {
  const elk = new ELK();

  const elkGraph: ElkNode = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.layered.spacing.nodeNodeBetweenLayers": "80",
      "elk.spacing.nodeNode": "50",
    },
    children: graph.nodes.map((n) => ({
      id: String(n.id),
      width: n.width ?? 320,
      height: n.height ?? 200,
    })),
    edges: graph.edges.map((e) => ({
      id: String(e.id),
      sources: [String(e.source)],
      targets: [String(e.target)],
    })),
  };

  const laidOut = (await elk.layout(elkGraph)) as ElkLayoutResult;
  const laidOutChildren = laidOut.children ?? [];

  const nodes = graph.nodes.map((n) => {
    const ln = laidOutChildren.find((c) => c.id === n.id);
    return {
      ...n,
      position: {
        x: ln?.x ?? 0,
        y: ln?.y ?? 0,
      },
    };
  });

  return { nodes, edges: graph.edges };
}
