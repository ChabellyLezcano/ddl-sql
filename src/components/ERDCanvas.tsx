"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import TableNode from "./TableNode";
import { useErdStore } from "@/store/erdStore";

const nodeTypes = { tableNode: TableNode };

export default function ERDCanvas() {
  const initialNodes = useErdStore((s) => s.nodes);
  const initialEdges = useErdStore((s) => s.edges);
  const setRfInstance = useErdStore((s) => s.setRfInstance);
  const setCanvasEl = useErdStore((s) => s.setCanvasEl);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // sync store → local state when graph changes
  useEffect(() => setNodes(initialNodes), [initialNodes, setNodes]);
  useEffect(() => setEdges(initialEdges), [initialEdges, setEdges]);

  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanvasEl(canvasRef.current);
    return () => setCanvasEl(null);
  }, [setCanvasEl]);

  const fitPadding = useMemo(() => ({ padding: 0.2 }), []);

  return (
    <div ref={canvasRef} className="w-full h-[70vh] rounded-xl overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={setRfInstance}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={fitPadding}
        panOnScroll
        selectionOnDrag
      >
        <Background />
        <MiniMap pannable zoomable />
        <Controls />
      </ReactFlow>
    </div>
  );
}
