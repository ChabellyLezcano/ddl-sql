import { create } from "zustand";
import type { Node, Edge, ReactFlowInstance } from "@xyflow/react";

export type SQLError = {
  message: string;
  line?: number;
  column?: number;
};

type ErdState = {
  sql: string;
  dialect: "postgres";
  errors: SQLError[] | null;
  loading: boolean;

  nodes: Node[];
  edges: Edge[];

  rfInstance: ReactFlowInstance | null;
  canvasEl: HTMLDivElement | null;

  setSql: (sql: string) => void;
  setDialect: (d: "postgres") => void;
  setErrors: (e: SQLError[] | null) => void;
  setLoading: (v: boolean) => void;

  setGraph: (nodes: Node[], edges: Edge[]) => void;
  setRfInstance: (i: ReactFlowInstance | null) => void;
  setCanvasEl: (el: HTMLDivElement | null) => void;

  reset: () => void;
};

export const useErdStore = create<ErdState>((set) => ({
  sql: `-- Example (PostgreSQL DDL)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE
);

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  body TEXT
);`,
  dialect: "postgres",
  errors: null,
  loading: false,

  nodes: [],
  edges: [],

  rfInstance: null,
  canvasEl: null,

  setSql: (sql) => set({ sql }),
  setDialect: (dialect) => set({ dialect }),
  setErrors: (errors) => set({ errors }),
  setLoading: (loading) => set({ loading }),

  setGraph: (nodes, edges) => set({ nodes, edges }),
  setRfInstance: (rfInstance) => set({ rfInstance }),
  setCanvasEl: (canvasEl) => set({ canvasEl }),

  reset: () =>
    set({
      errors: null,
      loading: false,
      nodes: [],
      edges: [],
    }),
}));
