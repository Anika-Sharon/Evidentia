
import EvidenceGraph from "../components/EvidenceGraph";

export default function EvidenceGraphPage() {
  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="text-cyan-400 text-sm font-semibold uppercase tracking-wider">
          Forensic Visualization
        </p>

        <h1 className="text-3xl font-bold text-white mt-2">
          Evidence Graph
        </h1>

        <p className="text-slate-400 mt-2">
          Explore connections between people, locations, vehicles and evidence.
        </p>
      </div>

      <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-5">
        <EvidenceGraph />
      </div>

      <p className="text-xs text-slate-500 mt-4">
        Fictional demonstration data. Connections require verification
        against original evidence.
      </p>
    </div>
  );
}
