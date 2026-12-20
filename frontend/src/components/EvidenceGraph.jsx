
import { useCallback, useEffect, useState } from "react";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import api from "../services/api";

const CASE_ID = "CASE-001";

const nodeColors = {
  PERSON: { background: "#164e63", border: "#06b6d4" },
  ORGANIZATION: { background: "#172554", border: "#3b82f6" },
  LOCATION: { background: "#422006", border: "#f59e0b" },
  EVENT: { background: "#3f1d3d", border: "#d946ef" },
  DATE: { background: "#312e81", border: "#818cf8" },
  UNKNOWN: { background: "#1e293b", border: "#64748b" },
};

function formatGraphData(graph) {
  const rawNodes = graph.nodes || [];
  const rawEdges = graph.edges || [];

  const nodes = rawNodes.map((node, index) => {
    const colors = nodeColors[node.type] || nodeColors.UNKNOWN;

    return {
      id: String(node.id),
      position: {
        x: 100 + (index % 3) * 280,
        y: 70 + Math.floor(index / 3) * 160,
      },
      data: {
        label: `${node.label || node.id} (${node.type || "UNKNOWN"})`,
      },
      style: {
        background: colors.background,
        color: "white",
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        padding: "14px",
        minWidth: "130px",
      },
    };
  });

  const edges = rawEdges.map((edge, index) => ({
    id: `edge-${index}`,
    source: String(edge.source),
    target: String(edge.target),
    label: edge.label || "related to",
    animated: true,
    style: { stroke: "#06b6d4" },
    labelStyle: { fill: "#94a3b8" },
  }));

  return { nodes, edges };
}

export default function EvidenceGraph() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const updateGraph = useCallback((graph) => {
    const formatted = formatGraphData(graph);

    setNodes(formatted.nodes);
    setEdges(formatted.edges);

    if (formatted.nodes.length === 0) {
      setMessage("No entities found in the available evidence.");
    } else {
      setMessage(
        `${formatted.nodes.length} entities and ${formatted.edges.length} relationships loaded.`
      );
    }
  }, [setNodes, setEdges]);

  const fetchGraph = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.get("/graph", {
        params: { case_id: CASE_ID },
      });

      updateGraph(response.data);
    } catch (err) {
      console.error("Failed to fetch graph:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load the evidence graph."
      );
    } finally {
      setLoading(false);
    }
  }, [updateGraph]);

  const generateGraph = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post("/graph/generate", {
        case_id: CASE_ID,
      });

      updateGraph(response.data);
    } catch (err) {
      console.error("Graph generation failed:", err);
      setError(
        err.response?.data?.detail ||
          "Graph generation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">
            Case: {CASE_ID}
          </p>
          {message && (
            <p className="text-sm text-cyan-400 mt-1">
              {message}
            </p>
          )}
        </div>

        <button
          onClick={generateGraph}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-sm font-semibold"
        >
          {loading ? "Generating..." : "Generate Graph"}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <p className="text-sm text-slate-400">
          Please wait while the evidence graph is loading...
        </p>
      )}

      <div className="w-full h-[520px] bg-[#0b1120] rounded-xl overflow-hidden">
        {nodes.length > 0 ? (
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
        ) : (
          <div className="h-full flex items-center justify-center text-center p-6">
            <p className="text-slate-400 text-sm">
              {loading
                ? "Loading evidence graph..."
                : "No graph data available. Upload evidence and generate the graph."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
