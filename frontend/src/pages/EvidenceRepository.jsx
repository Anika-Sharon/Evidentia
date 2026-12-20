
import { useState } from "react";
import {
  UploadCloud,
  FileText,
  Search,
  Trash2,
} from "lucide-react";
import useDocuments from "../hooks/useDocuments";

const CASE_ID = "CASE-001";

export default function EvidenceRepository() {
  const [search, setSearch] = useState("");

  const {
    documents,
    loading,
    uploading,
    deleting,
    error,
    uploadMessage,
    fetchDocuments,
    uploadDocuments,
    deleteDocument,
  } = useDocuments(CASE_ID);

  // Handle PDF upload
  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    const validFiles = files.filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (validFiles.length !== files.length) {
      alert("Only PDF files are allowed.");
    }

    if (validFiles.length > 0) {
      await uploadDocuments(validFiles);
    }

    event.target.value = "";
  };

  // Filter documents by filename
  const filteredDocuments = documents.filter((doc) =>
    (doc.filename || doc.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8">

      {/* Page Header */}
      <div>
        <p className="text-cyan-400 text-sm">
          CASE MANAGEMENT
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Evidence Repository
        </h1>

        <p className="text-slate-400 mt-2">
          Manage and organize your investigation documents.
        </p>
      </div>

      {/* Upload Section */}
      <label
        className={`block border-2 border-dashed border-slate-700 rounded-2xl p-12 text-center bg-[#111d32] transition ${
          uploading
            ? "opacity-60 cursor-not-allowed"
            : "hover:border-cyan-400 cursor-pointer"
        }`}
      >
        <UploadCloud
          size={42}
          className="mx-auto text-cyan-400"
        />

        <h2 className="text-lg font-semibold mt-4">
          {uploading
            ? "Uploading evidence documents..."
            : "Upload evidence documents"}
        </h2>

        <p className="text-sm text-slate-400 mt-2">
          {uploading
            ? "Please wait while the documents are processed."
            : "Select PDF documents from your computer"}
        </p>

        <span className="inline-block mt-5 bg-cyan-500 text-slate-950 font-semibold px-5 py-3 rounded-xl">
          {uploading ? "Uploading..." : "Choose PDF files"}
        </span>

        <input
          type="file"
          accept=".pdf,application/pdf"
          multiple
          disabled={uploading}
          onChange={handleUpload}
          className="hidden"
        />
      </label>

      {/* Success Message */}
      {uploadMessage && (
        <p className="text-sm text-green-400">
          {uploadMessage}
        </p>
      )}

      {/* Error Message */}
      {error && (
        <div className="text-sm text-red-400">
          <p>{error}</p>

          <button
            onClick={fetchDocuments}
            className="underline mt-2"
          >
            Refresh document list
          </button>
        </div>
      )}

      {/* Documents Section */}
      <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-6">

        {/* Documents Header */}
        <div className="flex flex-wrap justify-between gap-4 mb-6">

          <div>
            <h2 className="text-lg font-semibold">
              Documents
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              {documents.length} documents in this case
            </p>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2 bg-[#0b1120] px-3 rounded-xl">
            <Search
              size={17}
              className="text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="bg-transparent outline-none py-3 text-sm"
            />
          </div>
        </div>

        {/* Document List */}
        {loading ? (
          <div className="text-center py-12 text-slate-400">
            Loading documents from the server...
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <FileText
              size={35}
              className="mx-auto mb-3"
            />

            {documents.length === 0
              ? "No documents uploaded to this case yet."
              : "No matching documents found."}
          </div>
        ) : (
          <div className="space-y-3">

            {filteredDocuments.map((doc, index) => {
              const documentId =
                doc.id || doc.document_id;

              return (
                <div
                  key={documentId || index}
                  className="flex items-center gap-3 border border-slate-800 rounded-xl p-4"
                >

                  {/* PDF Icon */}
                  <FileText className="text-cyan-400 shrink-0" />

                  {/* Document Details */}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">
                      {doc.filename ||
                        doc.name ||
                        "Untitled document"}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {doc.pages != null
                        ? `${doc.pages} pages`
                        : "PDF evidence"}

                      {doc.status
                        ? ` · ${doc.status}`
                        : ""}
                    </p>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() =>
                      deleteDocument(documentId)
                    }
                    disabled={
                      deleting !== null ||
                      !documentId
                    }
                    title="Delete document"
                    className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    {deleting === documentId ? (
                      <span className="text-xs">
                        Deleting...
                      </span>
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>

                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* Footer */}
      <p className="text-xs text-slate-500">
        Showing documents retrieved from the EVIDENTIA backend
        for case {CASE_ID}.
      </p>

    </div>
  );
}
