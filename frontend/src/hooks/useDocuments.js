
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

export default function useDocuments(caseId) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  // Fetch documents for the current case
  const fetchDocuments = useCallback(async () => {
    if (!caseId) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get("/documents", {
        params: { case_id: caseId },
      });

      setDocuments(response.data.documents || []);
    } catch (err) {
      console.error("Failed to fetch documents:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load documents. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  // Upload PDF documents
  const uploadDocuments = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    setError("");
    setUploadMessage("");

    try {
      const formData = new FormData();

      formData.append("case_id", caseId);

      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      await api.post("/documents/upload", formData);

      setUploadMessage("Documents uploaded successfully!");

      await fetchDocuments();
    } catch (err) {
      console.error("Failed to upload documents:", err);

      setError(
        err.response?.data?.detail ||
          "Document upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  // Delete a document
  const deleteDocument = async (documentId) => {
    if (!documentId) {
      setError("Unable to identify this document.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this PDF? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeleting(documentId);
    setError("");
    setUploadMessage("");

    try {
      await api.delete(`/documents/${documentId}`, {
        params: { case_id: caseId },
      });

      setUploadMessage("Document deleted successfully!");

      await fetchDocuments();
    } catch (err) {
      console.error("Failed to delete document:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to delete document. Please try again."
      );
    } finally {
      setDeleting(null);
    }
  };

  // Automatically fetch documents when caseId changes
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    loading,
    uploading,
    deleting,
    error,
    uploadMessage,
    fetchDocuments,
    uploadDocuments,
    deleteDocument,
  };
}
