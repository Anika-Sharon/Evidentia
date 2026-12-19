
import Timeline from "../components/Timeline";

export default function TimelinePage() {
  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <p className="text-cyan-400 text-sm font-semibold uppercase tracking-wider">
          Investigation Timeline
        </p>

        <h1 className="text-3xl font-bold text-white mt-2">
          Evidence Timeline
        </h1>

        <p className="text-slate-400 mt-2">
          Review the sequence of reported events across documents.
        </p>
      </div>

      <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-5">
        <Timeline />
      </div>

      <p className="text-xs text-slate-500 mt-4">
        Fictional demonstration data. Reported times require verification
        against original source documents.
      </p>
    </div>
  );
}
