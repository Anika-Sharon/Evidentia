
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const CASE_ID = "CASE-001";

const eventColors = [
  "bg-cyan-400",
  "bg-blue-400",
  "bg-purple-400",
  "bg-amber-400",
];

export default function Timeline() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTimeline = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/timeline", {
        params: { case_id: CASE_ID },
      });

      setEvents(response.data.events || []);
    } catch (err) {
      console.error("Failed to fetch timeline:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load the evidence timeline."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  if (loading) {
    return (
      <div className="text-center py-12 text-slate-400">
        Loading evidence timeline...
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-red-400 text-sm">{error}</p>
        <button
          onClick={fetchTimeline}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-slate-300">
          No timeline events found for this case.
        </p>
        <button
          onClick={fetchTimeline}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm"
        >
          Refresh Timeline
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-slate-400">
          {events.length} reported events · Case {CASE_ID}
        </p>

        <button
          onClick={fetchTimeline}
          className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm"
        >
          Refresh
        </button>
      </div>

      {events.map((event, index) => (
        <div key={event.id || index} className="flex gap-5">
          <div className="flex flex-col items-center">
            <div
              className={`w-3 h-3 rounded-full ${
                eventColors[index % eventColors.length]
              }`}
            />

            {index !== events.length - 1 && (
              <div className="w-px flex-1 min-h-20 bg-slate-700" />
            )}
          </div>

          <div className="flex-1 bg-[#17243a] border border-slate-700 rounded-xl p-5 mb-2">
            <p className="text-cyan-400 text-sm font-semibold">
              {event.time || event.date || "Date not specified"}
            </p>

            <h3 className="text-white text-lg font-semibold mt-2">
              Reported Event
            </h3>

            <p className="text-slate-400 text-sm mt-2">
              {event.description}
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                {event.source || "Source unavailable"}
              </span>

              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                Page {event.page_number ?? "N/A"}
              </span>

              {event.confidence != null && (
                <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full">
                  Confidence: {Math.round(event.confidence * 100)}%
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
