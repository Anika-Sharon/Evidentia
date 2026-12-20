
import { useState } from "react";
import ReactMarkdown from "react-markdown";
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
import api from "../services/api";

const CASE_ID = "CASE-001";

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
  const [error, setError] = useState("");

  // Ask a question using the backend RAG API
  const askQuestion = async (value) => {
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
    setError("");

    try {
      const response = await api.post("/query", {
        case_id: CASE_ID,
        question: trimmed,
        document_ids: [],
      });

      const data = response.data;

      const assistantMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.answer || "No answer was returned.",
        insufficientEvidence: data.insufficient_evidence,
        citations: data.citations || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Query failed:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to get an answer. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset conversation
  const resetChat = () => {
    if (loading) return;

    setMessages([]);
    setQuestion("");
    setError("");
  };

  return (
    <div className="p-6 md:p-8 space-y-6">

      {/* Page Header */}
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
          disabled={loading}
          className="flex items-center gap-2 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
        >
          <RotateCcw size={16} />
          New conversation
        </button>
      </div>

      {/* Case Information */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111d32] border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="bg-cyan-500/10 p-2 rounded-lg">
            <ShieldCheck className="text-cyan-400" size={22} />
          </div>

          <div>
            <p className="font-semibold text-sm">{CASE_ID}</p>
            <p className="text-xs text-slate-400">
              Forensic Evidence Review
            </p>
          </div>
        </div>

        <span className="text-xs bg-cyan-500/10 text-cyan-400 px-3 py-2 rounded-lg">
          Demo workspace
        </span>
      </div>

      {/* Chat Workspace */}
      <div className="bg-[#111d32] border border-slate-800 rounded-2xl min-h-[520px] flex flex-col">

        {/* Assistant Header */}
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-cyan-500/10 p-2 rounded-lg">
            <Sparkles className="text-cyan-400" size={20} />
          </div>

          <div>
            <h2 className="font-semibold">
              Evidence Assistant
            </h2>

            <p className="text-xs text-slate-400">
              Answers should be verified against source documents.
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-5 space-y-6">

          {/* Welcome Screen */}
          {messages.length === 0 && (
            <div className="text-center py-10">
              <div className="bg-cyan-500/10 rounded-2xl p-4 inline-block">
                <Bot size={35} className="text-cyan-400" />
              </div>

              <h3 className="text-xl font-semibold mt-5">
                Ask your first question
              </h3>

              <p className="text-sm text-slate-400 mt-2">
                Explore the case using natural language.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8 text-left">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    onClick={() => askQuestion(item)}
                    disabled={loading}
                    className="border border-slate-700 rounded-xl p-4 text-sm text-slate-300 hover:border-cyan-400 hover:bg-cyan-500/5 transition disabled:opacity-40"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Conversation Messages */}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user"
                  ? "flex-row-reverse"
                  : "flex-row"
              }`}
            >
              {/* Avatar */}
              <div className="w-9 h-9 shrink-0 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                {message.role === "user" ? (
                  <User size={18} className="text-cyan-400" />
                ) : (
                  <Bot size={18} className="text-cyan-400" />
                )}
              </div>

              <div className="max-w-[85%] min-w-0 space-y-3">

                {/* Message Content */}
                <div
                  className={`rounded-2xl p-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-cyan-500/10 text-white"
                      : "bg-[#0b1120] border border-slate-800 text-slate-200"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div className="space-y-3 [&_strong]:font-bold [&_strong]:text-white [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6">
                      <ReactMarkdown>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    message.content
                  )}
                </div>

                {/* Insufficient Evidence Warning */}
                {message.insufficientEvidence && (
                  <div className="flex items-start gap-2 text-xs text-amber-400">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />

                    <p>
                      Insufficient evidence: the available documents do
                      not provide enough information to answer confidently.
                    </p>
                  </div>
                )}

                {/* Supporting Citations */}
                {message.citations?.length > 0 && (
                  <div className="space-y-3">

                    <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">
                      Supporting evidence · Retrieved sources
                    </p>

                    {message.citations.map((citation, index) => {
                      const citationText =
                        citation.text ||
                        citation.snippet ||
                        citation.content ||
                        citation.chunk_text ||
                        "";

                      return (
                        <div
                          key={citation.chunk_id || index}
                          className="border border-slate-700 rounded-xl p-4"
                        >

                          {/* Source Filename */}
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <FileText
                              size={17}
                              className="text-cyan-400 shrink-0"
                            />

                            <span className="break-all">
                              {citation.document_name ||
                                "Unknown document"}
                            </span>
                          </div>

                          {/* Page Number */}
                          <p className="text-xs text-slate-500 mt-2">
                            Page {citation.page_number ?? "Unknown"}
                          </p>

                          {/* Citation Text */}
                          <p className="text-sm text-slate-300 mt-3 leading-6">
                            {citationText.trim()
                              ? `"${citationText}"`
                              : "Source reference retrieved, but no excerpt text was provided by the backend."}
                          </p>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-center gap-3 text-sm text-cyan-400">
              <Bot size={20} />
              Searching evidence and preparing your answer...
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-400 bg-red-500/5 border border-red-500/20 rounded-xl p-4">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}
        </div>

        {/* Question Input */}
        <div className="p-5 border-t border-slate-800">
          <div className="flex items-center gap-3 bg-[#0b1120] border border-slate-700 rounded-xl p-2">

            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  askQuestion(question);
                }
              }}
              placeholder="Ask a question about the evidence..."
              disabled={loading}
              className="flex-1 min-w-0 bg-transparent outline-none px-3 py-3 text-sm text-white disabled:opacity-50"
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

            AI-generated answers must be verified against the original
            evidence documents.
          </p>
        </div>
      </div>
    </div>
  );
}
