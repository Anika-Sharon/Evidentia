
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

const initialNodes = [
  {
    id: "1",
    position: { x: 80, y: 100 },
    data: { label: "Person A" },
    style: {
      background: "#164e63",
      color: "white",
      border: "1px solid #06b6d4",
      borderRadius: "12px",
      padding: "14px",
    },
  },
  {
    id: "2",
    position: { x: 350, y: 30 },
    data: { label: "Blue Vehicle" },
    style: {
      background: "#172554",
      color: "white",
      border: "1px solid #3b82f6",
      borderRadius: "12px",
      padding: "14px",
    },
  },
  {
    id: "3",
    position: { x: 350, y: 200 },
    data: { label: "Warehouse" },
    style: {
      background: "#422006",
      color: "white",
      border: "1px solid #f59e0b",
      borderRadius: "12px",
      padding: "14px",
    },
  },
  {
    id: "4",
    position: { x: 620, y: 100 },
    data: { label: "Witness A" },
    style: {
      background: "#3f1d3d",
      color: "white",
      border: "1px solid #d946ef",
      borderRadius: "12px",
      padding: "14px",
    },
  },
];

const initialEdges = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    label: "mentioned vehicle",
    animated: true,
    style: { stroke: "#06b6d4" },
    labelStyle: { fill: "#94a3b8" },
  },
  {
    id: "e1-3",
    source: "1",
    target: "3",
    label: "near location",
    style: { stroke: "#f59e0b" },
    labelStyle: { fill: "#94a3b8" },
  },
  {
    id: "e2-4",
    source: "2",
    target: "4",
    label: "observed by",
    style: { stroke: "#3b82f6" },
    labelStyle: { fill: "#94a3b8" },
  },
];

export default function EvidenceGraph() {
  const [nodes, setNodes, onNodesChange] =
    useNodesState(initialNodes);

  const [edges, setEdges, onEdgesChange] =
    useEdgesState(initialEdges);

  return (
    <div className="w-full h-[520px] bg-[#0b1120] rounded-xl overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
      >
        <Background color="#334155" gap={20} />
        <Controls />
        <MiniMap
          nodeColor="#0891b2"
          maskColor="rgba(15, 23, 42, 0.7)"
        />
      </ReactFlow>
    </div>
  );
}
