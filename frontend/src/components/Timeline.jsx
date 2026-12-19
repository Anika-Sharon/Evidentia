
const events = [
  {
    time: "08:30 PM",
    title: "Initial Incident Report",
    description: "An incident was reported at the warehouse.",
    source: "Initial Incident Report",
    page: "Page 1",
    color: "bg-cyan-400",
  },
  {
    time: "09:00 PM",
    title: "Witness Observation",
    description: "Witness A reported seeing activity near the warehouse.",
    source: "Witness A Statement",
    page: "Page 2",
    color: "bg-blue-400",
  },
  {
    time: "09:30 PM",
    title: "Blue Vehicle Observed",
    description: "A blue vehicle was reportedly seen outside the building.",
    source: "Vehicle Observation Report",
    page: "Page 3",
    color: "bg-purple-400",
  },
  {
    time: "10:15 PM",
    title: "Conflicting Time Report",
    description: "Another statement reported a different incident time.",
    source: "Witness B Statement",
    page: "Page 4",
    color: "bg-amber-400",
  },
];

export default function Timeline() {
  return (
    <div className="space-y-6">
      {events.map((event, index) => (
        <div key={index} className="flex gap-5">
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full ${event.color}`} />
            {index !== events.length - 1 && (
              <div className="w-px flex-1 min-h-20 bg-slate-700" />
            )}
          </div>

          <div className="flex-1 bg-[#17243a] border border-slate-700 rounded-xl p-5 mb-2">
            <p className="text-cyan-400 text-sm font-semibold">
              {event.time}
            </p>

            <h3 className="text-white text-lg font-semibold mt-2">
              {event.title}
            </h3>

            <p className="text-slate-400 text-sm mt-2">
              {event.description}
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                {event.source}
              </span>

              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                {event.page}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
