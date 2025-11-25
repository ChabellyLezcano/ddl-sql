/* eslint-disable @typescript-eslint/no-unused-vars */
"use server";

import type { Node, Edge } from "@xyflow/react";
import { parsePostgresDDL } from "@/packages/parsers/postgres";
import { schemaToReactFlowGraph } from "@/packages/core/schema-to-graph";
import { layoutGraph } from "@/packages/core/layout";
import { inferRelationships } from "@/packages/core/infer-relationships";
import type { SQLError } from "@/store/erdStore";

type Dialect = "postgres";
type Graph = { nodes: Node[]; edges: Edge[] };

type GenerateERDResult = { graph: Graph; errors: null } | { graph: null; errors: SQLError[] };

export async function generateERD(
  sql: string,
  _dialect: Dialect = "postgres",
): Promise<GenerateERDResult> {
  if (!sql || sql.trim().length === 0) {
    return { graph: null, errors: [{ message: "SQL is empty" }] };
  }

  try {
    const ir = parsePostgresDDL(sql);

    // ✅ inferimos relaciones faltantes
    const enrichedIR = inferRelationships(ir);

    const graph = schemaToReactFlowGraph(enrichedIR);
    const laidOut = await layoutGraph(graph);
    return { graph: laidOut, errors: null };
  } catch (e: unknown) {
    const err = e as {
      message?: string;
      location?: { start?: { line?: number; column?: number } };
    };

    return {
      graph: null,
      errors: [
        {
          message: err.message ?? "SQL syntax error",
          line: err.location?.start?.line,
          column: err.location?.start?.column,
        },
      ],
    };
  }
}
