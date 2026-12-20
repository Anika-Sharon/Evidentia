
import { useEffect, useState } from "react";
import {
  FileText,
  Network,
  AlertTriangle,
  MessageSquareText,
  ArrowUpRight,
} from "lucide-react";

import StatCard from "../components/StatCard";
import api from "../services/api";

const CASE_ID = "CASE-001";

export default function Dashboard() {
  const [stats, setStats] = useState({
    documents: 0,
    evidenceLinks: 0,
    inconsistencies: 0,
    queries: "—",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");

      try {
        const [
          documentsResult,
          graphResult,
          contradictionsResult,
        ] = await Promise.allSettled([
          api.get("/documents", {
            params: { case_id: CASE_ID },
          }),

          api.get("/graph", {
            params: { case_id: CASE_ID },
          }),

          api.get("/contradictions", {
            params: { case_id: CASE_ID },
          }),
        ]);

        const nextStats = {
          documents: 0,
          evidenceLinks: 0,
          inconsistencies: 0,
          queries: "—",
        };

        let failedRequests = 0;

        // Documents count
        if (documentsResult.status === "fulfilled") {
          const documents =
            documentsResult.value.data.documents || [];

          nextStats.documents = documents.length;
        } else {
          failedRequests++;
          console.error(
            "Failed to fetch documents:",
            documentsResult.reason
          );
        }

        // Evidence relationships count
        if (graphResult.status === "fulfilled") {
          const graph = graphResult.value.data;

          nextStats.evidenceLinks = Array.isArray(graph.edges)
            ? graph.edges.length
            : 0;
        } else {
          failedRequests++;
          console.error(
            "Failed to fetch evidence graph:",
            graphResult.reason
          );
        }

        // Potential inconsistencies count
        if (contradictionsResult.status === "fulfilled") {
          const contradictions =
            contradictionsResult.value.data.contradictions || [];

          nextStats.inconsistencies = contradictions.length;
        } else {
          failedRequests++;
          console.error(
            "Failed to fetch contradictions:",
            contradictionsResult.reason
          );
        }

        setStats(nextStats);

        if (failedRequests > 0) {
          setError(
            "Some dashboard statistics could not be loaded. Please refresh."
          );
        }
      } catch (err) {
        console.error("Dashboard loading failed:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="p-8 space-y-8">

      {/* Page Header */}
      <div>
        <p className="text-cyan-400 text-sm font-medium">
          FORENSIC WORKSPACE
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Evidence Overview
        </h1>

        <p className="text-slate-400 mt-2">
          From scattered evidence to connected intelligence.
        </p>
      </div>

      {/* Dashboard Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Documents"
          value={
            loading
              ? "..."
              : String(stats.documents).padStart(2, "0")
          }
          subtitle="Uploaded evidence documents"
          icon={FileText}
        />

        <StatCard
          title="Evidence Links"
          value={
            loading ? "..." : String(stats.evidenceLinks)
          }
          subtitle="Connections identified"
          icon={Network}
        />

        <StatCard
          title="Potential Inconsistencies"
          value={
            loading
              ? "..."
              : String(stats.inconsistencies).padStart(2, "0")
          }
          subtitle="Require human review"
          icon={AlertTriangle}
        />

        <StatCard
          title="Queries"
          value={stats.queries}
          subtitle="Query history not connected"
          icon={MessageSquareText}
        />

      </div>

      {/* Loading / Error */}
      {error && (
        <div className="text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Investigation and Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Active Investigation */}
        <div className="xl:col-span-2 bg-[#111d32] border border-slate-800 rounded-2xl p-6">

          <h2 className="text-lg font-semibold">
            Active Investigation
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            {CASE_ID} · Fictional demonstration
          </p>

          <h3 className="text-2xl font-semibold mt-8">
            Forensic Evidence Review
          </h3>

          <p className="text-slate-400 text-sm mt-3 leading-6">
            Explore uploaded witness statements, supporting documents,
            potential inconsistencies, and connected evidence through
            one unified investigation workspace.
          </p>

          <div className="flex flex-wrap gap-3 mt-7">

            <span className="bg-cyan-500/10 text-cyan-400 px-3 py-2 rounded-lg text-xs">
              {loading
                ? "Loading documents..."
                : `${stats.documents} Documents`}
            </span>

            <span className="bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg text-xs">
              Evidence indexed
            </span>

          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-6">

          <h2 className="font-semibold">
            Quick Actions
          </h2>

          {[
            "Upload evidence",
            "Ask a forensic question",
            "Review inconsistencies",
          ].map((action) => (
            <div
              key={action}
              className="flex items-center justify-between border-b border-slate-800 py-5 text-sm text-slate-300"
            >
              {action}

              <ArrowUpRight
                size={17}
                className="text-cyan-400"
              />
            </div>
          ))}

        </div>
      </div>

      {/* Footer */}
      <p className="text-xs text-slate-500">
        EVIDENTIA supports evidence exploration. All findings require human verification.
      </p>

    </div>
  );
}
