
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Upload,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  getDocuments,
  uploadDocument,
  type Document,
} from "../../lib/api";

import DocumentsHeader from "../components/documents/DocumentsHeader";
import DocumentToolbar from "../components/documents/DocumentToolbar";
import DocumentGrid from "../components/documents/DocumentGrid";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);

    try {
      setError("");
      const result = await getDocuments();
      setDocuments(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load documents"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const result = await uploadDocument(file);

      if (result.duplicate) {
        setSuccess(`${result.filename} is already indexed.`);
      } else {
        setSuccess(`${result.filename} uploaded and indexed successfully.`);
      }

      await loadDocuments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Document upload failed"
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  const filteredDocuments = documents.filter((document) =>
    document.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <DocumentsHeader
        loading={loading}
        onRefresh={loadDocuments}
      />

      {/* Main content */}
      <div className="flex-1 overflow-y-auto bg-[#090909]">
        <div className="mx-auto min-h-full max-w-6xl bg-[#090909] px-6 py-10">

          {/* Page heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-[#f0f0f0]">
              Your documents
            </h2>

            <p className="mt-2 text-sm text-[#858585]">
              Upload and manage documents indexed by your AI assistant.
            </p>
          </div>

          {/* Upload area */}
          <div
            role="button"
            tabIndex={uploading ? -1 : 0}
            aria-disabled={uploading}
            onClick={() => {
              if (!uploading) fileInputRef.current?.click();
            }}
            onKeyDown={(event) => {
              if (
                !uploading &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
           className={`mb-8 rounded-2xl border border-[#34383f] bg-[#17191d] px-6 py-12 text-center transition-colors duration-200 hover:border-[#444b56] hover:bg-[#1c1f24] focus-visible:outline-2 focus-visible:outline-[#777777] ${
              uploading ? "cursor-not-allowed opacity-70" : "cursor-pointer"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.csv,.docx,.json"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />

            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#383838] bg-[#252525]">
              {uploading ? (
                <LoaderCircle
                  size={22}
                  className="animate-spin text-[#c0c0c0]"
                />
              ) : (
                <Upload size={22} className="text-[#bdbdbd]" />
              )}
            </div>

            <h3 className="font-semibold text-[#eeeeee]">
              {uploading
                ? "Uploading and indexing..."
                : "Upload a document"}
            </h3>

            <p className="mt-2 text-sm text-[#888888]">
              Click to browse and select a document.
            </p>

            <p className="mt-3 text-xs text-[#666666]">
              PDF, TXT, CSV, DOCX, JSON · Maximum size 20 MB
            </p>
          </div>

          {/* Error notification */}
          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Success notification */}
          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={16} />
              {success}
            </div>
          )}

          {/* Document toolbar */}
          <DocumentToolbar
            count={documents.length}
            search={search}
            onSearchChange={setSearch}
          />

          {/* Document cards */}
          <DocumentGrid
            documents={filteredDocuments}
            loading={loading}
          />

        </div>
      </div>
    </>
  );
}
