import type { SchemaIR, TableIR, ForeignKeyIR } from "./schema-ir";
import type { Node, Edge } from "@xyflow/react";

function inferCardinality(source: TableIR, fk: ForeignKeyIR): "1:1" | "1:M" {
  if (fk.columns.length === 1) {
    const col = source.columns.find((c) => c.name === fk.columns[0]);
    if (col?.unique) return "1:1";
  }
  return "1:M";
}

export function schemaToReactFlowGraph(ir: SchemaIR): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const tableMap = new Map<string, TableIR>(ir.tables.map((t) => [t.name, t]));

  for (const t of ir.tables) {
    const rowHeight = 28;
    const headerHeight = 40;
    const height = headerHeight + t.columns.length * rowHeight;

    const node: Node = {
      id: t.name,
      type: "tableNode",
      position: { x: 0, y: 0 },
      data: t,
      width: 320,
      height,
    };

    nodes.push(node);

    for (const fk of t.foreignKeys) {
      const isComposite = fk.columns.length > 1 || fk.refColumns.length > 1;
      const card = inferCardinality(t, fk);

      const edge: Edge = {
        id: `${t.name}->${fk.refTable}:${fk.columns.join(",")}`,
        source: t.name,
        target: fk.refTable,
        type: "smoothstep",

        // Dashed edge
        style: { strokeDasharray: "6 4" },

        // Relation label: bigger, white pill, dark text
        label: `(${card})`,
        labelStyle: {
          fontSize: 14,
          fontWeight: 600,
          fill: "#111827", // near-black text
        },
        labelShowBg: true,
        labelBgStyle: {
          fill: "#FFFFFF", // white background
          fillOpacity: 1,
          stroke: "#D1D5DB", // light gray border
          strokeWidth: 1,
        },
        labelBgPadding: [6, 4],
        labelBgBorderRadius: 999, // pill style
      };

      // Only attach handles for simple FKs (1 column ↔ 1 column)
      if (!isComposite) {
        const refTable = tableMap.get(fk.refTable);
        const targetCol = fk.refColumns[0];

        edge.sourceHandle = fk.columns[0];
        edge.targetHandle = refTable
          ? (refTable.columns.find((c) => c.name === targetCol)?.name ?? targetCol)
          : targetCol;
      }

      edges.push(edge);
    }
  }

  return { nodes, edges };
}
