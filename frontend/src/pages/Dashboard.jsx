
import {
  FileText,
  Network,
  AlertTriangle,
  MessageSquareText,
  ArrowUpRight,
} from "lucide-react";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  return (
    <div className="p-8 space-y-8">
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Documents" value="08" subtitle="Fictional demo case" icon={FileText} />
        <StatCard title="Evidence Links" value="24" subtitle="Connections identified" icon={Network} />
        <StatCard title="Potential Inconsistencies" value="03" subtitle="Require human review" icon={AlertTriangle} />
        <StatCard title="Queries" value="12" subtitle="Questions explored" icon={MessageSquareText} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-[#111d32] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold">Active Investigation</h2>
          <p className="text-sm text-slate-400 mt-2">CASE-001 · Fictional demonstration</p>

          <h3 className="text-2xl font-semibold mt-8">
            The Midnight Warehouse Incident
          </h3>

          <p className="text-slate-400 text-sm mt-3 leading-6">
            Explore witness statements, incident reports, vehicle observations,
            and other evidence through one connected workspace.
          </p>

          <div className="flex flex-wrap gap-3 mt-7">
            <span className="bg-cyan-500/10 text-cyan-400 px-3 py-2 rounded-lg text-xs">
              8 Documents
            </span>
            <span className="bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg text-xs">
              Evidence indexed
            </span>
          </div>
        </div>

        <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-6">
          <h2 className="font-semibold">Quick Actions</h2>

          {[
            "Upload evidence",
            "Ask a forensic question",
            "Review inconsistencies",
          ].map((action) => (
            <div key={action} className="flex items-center justify-between border-b border-slate-800 py-5 text-sm text-slate-300">
              {action}
              <ArrowUpRight size={17} className="text-cyan-400" />
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        EVIDENTIA supports evidence exploration. All findings require human verification.
      </p>
    </div>
  );
}
