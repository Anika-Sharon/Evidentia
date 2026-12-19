
import { useState } from "react";
import {
  Send,
  Bot,
  User,
  FileText,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

const demoAnswer = {
  answer:
    "According to the fictional witness statement, a blue vehicle was observed outside the warehouse at approximately 9:30 PM. The security observation log also records activity around the same period. These reports provide a starting point for further investigation.",
  citations: [
    {
      document: "witness_A_statement.pdf",
      page: 3,
      excerpt:
        "I noticed a blue vehicle outside the building at approximately 9:30 PM.",
    },
    {
      document: "security_observation_log.pdf",
      page: 2,
      excerpt:
        "Vehicle activity was recorded near the warehouse entrance during the evening observation period.",
    },
  ],
};

const suggestions = [
  "When was the blue vehicle first observed?",
  "What did the witnesses report?",
  "Which documents mention the warehouse entrance?",
  "Are there conflicting incident times?",
];

export default function ForensicQuery() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const askQuestion = (value) => {
    const trimmed = value.trim();

    if (!trimmed || loading) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    // Temporary frontend demo response.
    // This will be replaced by the backend API.
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: demoAnswer.answer,
          citations: demoAnswer.citations,
        },
      ]);

      setLoading(false);
    }, 1000);
  };

  const resetChat = () => {
    setMessages([]);
    setQuestion("");
    setLoading(false);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <p className="text-cyan-400 text-sm font-medium">
            AI INVESTIGATION WORKSPACE
          </p>

          <h1 className="text-3xl font-bold mt-2">
            Forensic Query
          </h1>

          <p className="text-slate-400 mt-2">
            Ask questions and explore information across case documents.
          </p>
        </div>

        <button
          onClick={resetChat}
          className="flex items-center gap-2 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RotateCcw size={16} />
          New conversation
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111d32] border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="bg-cyan-500/10 p-2 rounded-lg">
            <ShieldCheck className="text-cyan-400" size={22} />
          </div>

          <div>
            <p className="font-semibold text-sm">CASE-001</p>
            <p className="text-xs text-slate-400">
              Midnight Warehouse Incident
            </p>
          </div>
        </div>

        <span className="text-xs bg-cyan-500/10 text-cyan-400 px-3 py-2 rounded-lg">
          Demo workspace
        </span>
      </div>

      <div className="bg-[#111d32] border border-slate-800 rounded-2xl min-h-[520px] flex flex-col">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-cyan-500/10 p-2 rounded-lg">
            <Sparkles className="text-cyan-400" size={20} />
          </div>

          <div>
            <h2 className="font-semibold">Evidence Assistant</h2>
            <p className="text-xs text-slate-400">
              Answers should be verified against source documents.
            </p>
          </div>
        </div>

        <div className="flex-1 p-5 space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-10">
              <div className="bg-cyan-500/10 rounded-2xl p-4 inline-block">
                <Bot size={35} className="text-cyan-400" />
              </div>

              <h3 className="text-xl font-semibold mt-5">
                Ask your first question
              </h3>

              <p className="text-sm text-slate-400 mt-2">
                Explore the fictional case using natural language.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8 text-left">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    onClick={() => askQuestion(item)}
                    className="border border-slate-700 rounded-xl p-4 text-sm text-slate-300 hover:border-cyan-400 hover:bg-cyan-500/5 transition"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user"
                  ? "flex-row-reverse"
                  : "flex-row"
              }`}
            >
              <div className="w-9 h-9 shrink-0 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                {message.role === "user" ? (
                  <User size={18} className="text-cyan-400" />
                ) : (
                  <Bot size={18} className="text-cyan-400" />
                )}
              </div>

              <div className="max-w-[85%] space-y-3">
                <div
                  className={`rounded-2xl p-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-cyan-500/10 text-white"
                      : "bg-[#0b1120] border border-slate-800 text-slate-200"
                  }`}
                >
                  {message.content}
                </div>

                {message.citations && (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">
                      Supporting evidence · Demo data
                    </p>

                    {message.citations.map((citation, index) => (
                      <div
                        key={index}
                        className="border border-slate-700 rounded-xl p-4"
                      >
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <FileText
                            size={17}
                            className="text-cyan-400"
                          />
                          {citation.document}
                        </div>

                        <p className="text-xs text-slate-500 mt-2">
                          Page {citation.page}
                        </p>

                        <p className="text-sm text-slate-300 mt-3 leading-6">
                          "{citation.excerpt}"
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-sm text-cyan-400">
              <Bot size={20} />
              Preparing demo response...
            </div>
          )}
        </div>

        <div className="p-5 border-t border-slate-800">
          <div className="flex items-center gap-3 bg-[#0b1120] border border-slate-700 rounded-xl p-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") askQuestion(question);
              }}
              placeholder="Ask a question about the evidence..."
              className="flex-1 min-w-0 bg-transparent outline-none px-3 py-3 text-sm text-white"
            />

            <button
              onClick={() => askQuestion(question)}
              disabled={!question.trim() || loading}
              className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 p-3 rounded-lg transition"
            >
              <Send size={19} />
            </button>
          </div>

          <p className="text-xs text-slate-500 mt-3 flex items-center gap-2">
            <AlertCircle size={14} />
            Demo responses only. Connect the evidence backend before using
            this for actual case documents.
          </p>
        </div>
      </div>
    </div>
  );
}

