
import { useState } from "react";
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

const demoContradictions = [
  {
    id: "CON001",
    topic: "Incident Time",
    severity: "High",
    status: "Requires Review",
    explanation:
      "Two witness statements report different times for the incident. The discrepancy requires further verification.",
    claims: [
      {
        document: "witness_A_statement.pdf",
        page: 2,
        statement: "The incident occurred at approximately 9:30 PM.",
      },
      {
        document: "witness_B_statement.pdf",
        page: 4,
        statement: "I heard the incident at around 10:15 PM.",
      },
    ],
  },
  {
    id: "CON002",
    topic: "Vehicle Description",
    severity: "Medium",
    status: "Requires Review",
    explanation:
      "The reports describe different vehicle colours. Investigators should examine the original observations.",
    claims: [
      {
        document: "vehicle_observation.pdf",
        page: 1,
        statement: "A blue vehicle was seen near the warehouse entrance.",
      },
      {
        document: "security_guard_statement.pdf",
        page: 3,
        statement: "A dark grey vehicle was parked outside the building.",
      },
    ],
  },
  {
    id: "CON003",
    topic: "Number of Individuals",
    severity: "Low",
    status: "Under Investigation",
    explanation:
      "One report mentions two individuals while another describes three people near the location.",
    claims: [
      {
        document: "initial_incident_report.pdf",
        page: 2,
        statement: "Two individuals were reported near the warehouse.",
      },
      {
        document: "cctv_observation_log.pdf",
        page: 5,
        statement: "Three individuals were visible near the entrance.",
      },
    ],
  },
];

export default function Contradictions() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const [statuses, setStatuses] = useState(
    Object.fromEntries(
      demoContradictions.map((item) => [item.id, item.status])
    )
  );

  const filtered = demoContradictions.filter((item) => {
    const matchesSearch =
      item.topic.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.severity === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = (id, status) => {
    setStatuses((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  const severityStyle = {
    High: "bg-red-500/10 text-red-400 border-red-500/20",
    Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    Low: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  };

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
      </div>

      {/* Notice */}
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
          <p className="text-3xl font-bold mt-4">03</p>
          <p className="text-sm text-slate-400 mt-1">
            Potential inconsistencies
          </p>
        </div>

        <div className="bg-[#111d32] border border-slate-800 rounded-xl p-5">
          <ShieldAlert className="text-red-400" size={22} />
          <p className="text-3xl font-bold mt-4">01</p>
          <p className="text-sm text-slate-400 mt-1">
            High severity
          </p>
        </div>

        <div className="bg-[#111d32] border border-slate-800 rounded-xl p-5">
          <Clock className="text-amber-400" size={22} />
          <p className="text-3xl font-bold mt-4">
            {Object.values(statuses).filter(
              (status) => status !== "Reviewed"
            ).length.toString().padStart(2, "0")}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Awaiting review
          </p>
        </div>
      </div>

      {/* Search and Filter */}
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

      {/* Contradiction List */}
      <div className="space-y-4">

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">
            Detected differences
          </h2>

          <span className="text-sm text-slate-400">
            {filtered.length} results
          </span>
        </div>

        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-[#111d32] border border-slate-800 rounded-2xl p-5 space-y-4"
          >

            <div className="flex flex-wrap justify-between gap-3">

              <div className="flex gap-3 items-center">
                <div className="bg-amber-500/10 p-3 rounded-xl">
                  <AlertTriangle
                    className="text-amber-400"
                    size={21}
                  />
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
                  className={`text-xs border rounded-full px-3 py-1 ${severityStyle[item.severity]}`}
                >
                  {item.severity} severity
                </span>

                <span className="text-xs bg-slate-700/50 text-slate-300 rounded-full px-3 py-1">
                  {statuses[item.id]}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-6">
              {item.explanation}
            </p>

            {/* Source preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              {item.claims.map((claim, index) => (
                <div
                  key={index}
                  className="bg-[#0b1120] border border-slate-800 rounded-xl p-4"
                >
                  <div className="flex gap-2 items-center text-sm font-medium">
                    <FileText
                      size={16}
                      className="text-cyan-400"
                    />
                    <span className="break-all">
                      {claim.document}
                    </span>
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

                  {["Requires Review", "Under Investigation", "Reviewed"].map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => updateStatus(item.id, status)}
                        className={`text-xs rounded-lg px-3 py-2 border ${
                          statuses[item.id] === status
                            ? "bg-cyan-500/10 border-cyan-400 text-cyan-300"
                            : "border-slate-700 text-slate-400 hover:border-slate-500"
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}

                </div>

                {statuses[item.id] === "Reviewed" && (
                  <p className="text-xs text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 size={15} />
                    Marked as reviewed in this demo session.
                  </p>
                )}

              </div>
            )}

          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            No matching inconsistencies found.
          </div>
        )}

      </div>

      <p className="text-xs text-slate-500">
        Fictional demonstration data. Review status is temporary and is
        not saved to the backend.
      </p>

    </div>
  );
}
