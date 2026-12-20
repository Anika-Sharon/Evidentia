
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  FileText,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  Eye,
  ShieldAlert,
  ArrowLeftRight,
} from "lucide-react";
import api from "../services/api";

const CASE_ID = "CASE-001";

const severityStyle = {
  High: "bg-red-500/10 text-red-400 border-red-500/20",
  Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Low: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
};

const normalizeStatus = (status) => {
  const value = (status || "requires_review").toLowerCase().replaceAll(" ", "_");

  if (value === "reviewed") return "reviewed";
  if (value === "resolved") return "resolved";
  if (value === "dismissed") return "dismissed";

  return "requires_review";
};

const displayStatus = (status) => ({
  requires_review: "Requires Review",
  reviewed: "Reviewed",
  resolved: "Resolved",
  dismissed: "Dismissed",
}[normalizeStatus(status)]);

const normalizeContradiction = (item) => ({
  ...item,
  id: item.id || item.contradiction_id,
  severity: ["High", "Medium", "Low"].includes(item.severity)
    ? item.severity
    : "Medium",
  status: normalizeStatus(item.status),
  claims: (item.claims || []).map((claim) => ({
    document:
      claim.source || claim.document_name || claim.document || "Source unavailable",
    page: claim.page ?? claim.page_number ?? "N/A",
    statement:
      claim.statement || claim.text || claim.claim || "No statement provided.",
  })),
});

export default function Contradictions() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchContradictions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/contradictions", {
        params: { case_id: CASE_ID },
      });

      const results = (response.data.contradictions || []).map(
        normalizeContradiction
      );

      setItems(results);
    } catch (err) {
      console.error("Failed to fetch contradictions:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load potential inconsistencies."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContradictions();
  }, [fetchContradictions]);

  const analyzeContradictions = async () => {
    setAnalyzing(true);
    setError("");
    setMessage("");

    try {
      await api.post("/contradictions/analyze", {
        case_id: CASE_ID,
      });

      await fetchContradictions();
      setMessage("Analysis completed. Results have been refreshed.");
    } catch (err) {
      console.error("Contradiction analysis failed:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to analyze the case documents."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const updateStatus = async (item, status) => {
    setUpdatingId(item.id);
    setError("");
    setMessage("");

    try {
      await api.patch(
        `/contradictions/${encodeURIComponent(item.id)}`,
        { status }
      );

      setItems((previous) =>
        previous.map((entry) =>
          entry.id === item.id ? { ...entry, status } : entry
        )
      );

      setMessage("Review status updated successfully.");
    } catch (err) {
      console.error("Failed to update review status:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to update the review status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (item.topic || "").toLowerCase().includes(searchText) ||
        (item.id || "").toLowerCase().includes(searchText) ||
        item.claims.some(
          (claim) =>
            claim.statement.toLowerCase().includes(searchText) ||
            claim.document.toLowerCase().includes(searchText)
        );

      const matchesFilter =
        filter === "All" || item.severity === filter;

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const highSeverity = items.filter(
    (item) => item.severity === "High"
  ).length;

  const awaitingReview = items.filter(
    (item) => item.status === "requires_review"
  ).length;

  return (
    <div className="p-6 md:p-8 space-y-7">
      {/* Header */}
      <div>
        <p className="text-cyan-400 text-sm font-medium">
          CROSS-DOCUMENT ANALYSIS
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Potential Inconsistencies
        </h1>

        <p className="text-slate-400 mt-2">
          Identify and review conflicting information across case documents.
        </p>

        <p className="text-xs text-slate-500 mt-2">
          Active case: {CASE_ID}
        </p>
      </div>

      {/* Human verification notice */}
      <div className="flex gap-3 items-start bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
        <ShieldAlert className="text-amber-400 shrink-0" size={21} />

        <div>
          <p className="text-sm font-semibold text-amber-300">
            Human verification required
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Differences between statements are potential inconsistencies,
            not proof of deception or wrongdoing.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111d32] border border-slate-800 rounded-xl p-5">
          <AlertTriangle className="text-cyan-400" size={22} />
          <p className="text-3xl font-bold mt-4">
            {items.length.toString().padStart(2, "0")}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Potential inconsistencies
          </p>
        </div>

        <div className="bg-[#111d32] border border-slate-800 rounded-xl p-5">
          <ShieldAlert className="text-red-400" size={22} />
          <p className="text-3xl font-bold mt-4">
            {highSeverity.toString().padStart(2, "0")}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            High severity
          </p>
        </div>

        <div className="bg-[#111d32] border border-slate-800 rounded-xl p-5">
          <Clock className="text-amber-400" size={22} />
          <p className="text-3xl font-bold mt-4">
            {awaitingReview.toString().padStart(2, "0")}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Awaiting review
          </p>
        </div>
      </div>

      {/* Analysis action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">
          Run AI analysis on the uploaded case documents.
        </p>

        <button
          onClick={analyzeContradictions}
          disabled={analyzing || loading}
          className="px-5 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-sm font-semibold"
        >
          {analyzing ? "Analyzing..." : "Analyze Documents"}
        </button>
      </div>

      {message && (
        <p className="text-sm text-emerald-400">{message}</p>
      )}

      {error && (
        <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Search and filter */}
      <div className="bg-[#111d32] border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3">
        <div className="flex items-center gap-3 bg-[#0b1120] border border-slate-700 rounded-lg px-4 flex-1">
          <Search size={18} className="text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inconsistencies..."
            className="bg-transparent outline-none py-3 w-full text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={17} className="text-slate-400" />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-[#0b1120] border border-slate-700 rounded-lg px-4 py-3 text-sm outline-none"
          >
            <option value="All">All severity</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">
            Detected differences
          </h2>

          <span className="text-sm text-slate-400">
            {filtered.length} results
          </span>
        </div>

        {loading ? (
          <p className="text-center py-12 text-slate-400">
            Loading potential inconsistencies...
          </p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-[#111d32] border border-slate-800 rounded-xl">
            <p className="text-slate-300">
              No potential inconsistencies found.
            </p>
            <p className="text-sm text-slate-500 mt-2">
              Try running AI analysis after uploading case documents.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#111d32] border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div className="flex gap-3 items-center">
                  <div className="bg-amber-500/10 p-3 rounded-xl">
                    <AlertTriangle className="text-amber-400" size={21} />
                  </div>

                  <div>
                    <p className="font-semibold">{item.topic}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {item.id}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  <span
                    className={`text-xs border rounded-full px-3 py-1 ${
                      severityStyle[item.severity]
                    }`}
                  >
                    {item.severity} severity
                  </span>

                  <span className="text-xs bg-slate-700/50 text-slate-300 rounded-full px-3 py-1">
                    {displayStatus(item.status)}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-6">
                {item.explanation}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {item.claims.map((claim, index) => (
                  <div
                    key={index}
                    className="bg-[#0b1120] border border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex gap-2 items-center text-sm font-medium">
                      <FileText size={16} className="text-cyan-400" />
                      <span className="break-all">{claim.document}</span>
                    </div>

                    <p className="text-xs text-slate-500 mt-2">
                      Page {claim.page}
                    </p>

                    <p className="text-sm text-slate-300 mt-3 leading-6">
                      "{claim.statement}"
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between gap-3 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ArrowLeftRight size={15} />
                  Cross-document comparison
                </div>

                <button
                  onClick={() =>
                    setSelected(selected === item.id ? null : item.id)
                  }
                  className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300"
                >
                  <Eye size={16} />
                  {selected === item.id ? "Close review" : "Review"}
                </button>
              </div>

              {selected === item.id && (
                <div className="bg-[#0b1120] border border-cyan-500/20 rounded-xl p-4 space-y-3">
                  <h3 className="font-semibold text-sm">
                    Investigator review
                  </h3>

                  <p className="text-xs text-slate-400">
                    Update the review status after examining the original
                    source documents.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {[
                      ["requires_review", "Requires Review"],
                      ["reviewed", "Reviewed"],
                      ["resolved", "Resolved"],
                      ["dismissed", "Dismissed"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        disabled={updatingId === item.id}
                        onClick={() => updateStatus(item, value)}
                        className={`text-xs rounded-lg px-3 py-2 border disabled:opacity-50 ${
                          item.status === value
                            ? "bg-cyan-500/10 border-cyan-400 text-cyan-300"
                            : "border-slate-700 text-slate-400 hover:border-slate-500"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {item.status === "reviewed" && (
                    <p className="text-xs text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 size={15} />
                      Review status saved.
                    </p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <p className="text-xs text-slate-500">
        AI-generated differences require human verification against original
        evidence. Review statuses are saved to the backend.
      </p>
    </div>
  );
}
