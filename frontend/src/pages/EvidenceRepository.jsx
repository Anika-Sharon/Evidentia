
import { useState } from "react";
import {
  UploadCloud,
  FileText,
  Search,
  Trash2,
} from "lucide-react";

export default function EvidenceRepository() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || []);

    const newFiles = files.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      size: (file.size / 1024).toFixed(1) + " KB",
      type: file.type,
    }));

    setDocuments((prev) => [...prev, ...newFiles]);
    event.target.value = "";
  };

  const removeDocument = (id) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8">
      <div>
        <p className="text-cyan-400 text-sm">CASE MANAGEMENT</p>
        <h1 className="text-3xl font-bold mt-2">
          Evidence Repository
        </h1>
        <p className="text-slate-400 mt-2">
          Manage and organize your investigation documents.
        </p>
      </div>

      <label className="block border-2 border-dashed border-slate-700 rounded-2xl p-12 text-center bg-[#111d32] hover:border-cyan-400 cursor-pointer transition">
        <UploadCloud size={42} className="mx-auto text-cyan-400" />

        <h2 className="text-lg font-semibold mt-4">
          Upload evidence documents
        </h2>

        <p className="text-sm text-slate-400 mt-2">
          Select PDF documents from your computer
        </p>

        <span className="inline-block mt-5 bg-cyan-500 text-slate-950 font-semibold px-5 py-3 rounded-xl">
          Choose PDF files
        </span>

        <input
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={handleUpload}
          className="hidden"
        />
      </label>

      <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-wrap justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold">Documents</h2>
            <p className="text-sm text-slate-400 mt-1">
              {documents.length} selected files
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#0b1120] px-3 rounded-xl">
            <Search size={17} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="bg-transparent outline-none py-3 text-sm"
            />
          </div>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <FileText size={35} className="mx-auto mb-3" />
            No documents selected yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 border border-slate-800 rounded-xl p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="text-cyan-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.size}</p>
                  </div>
                </div>

                <button
                  onClick={() => removeDocument(doc.id)}
                  className="text-slate-500 hover:text-red-400"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500">
        Files are currently selected locally. Server upload will be
        connected through the backend API.
      </p>
    </div>
  );
}
