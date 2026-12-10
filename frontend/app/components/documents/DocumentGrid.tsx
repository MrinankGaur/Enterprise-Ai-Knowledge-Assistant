
import { FileText, LoaderCircle } from "lucide-react";
import DocumentCard from "./DocumentCard";
import type { DocumentGridProps } from "./types";

export default function DocumentGrid({
  documents,
  loading,
}: DocumentGridProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-[#292929] bg-[#111111] py-16 text-sm text-[#888888]">
        <LoaderCircle size={18} className="animate-spin" />
        Loading documents...
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="rounded-xl border border-[#292929] bg-[#111111] py-16 text-center">
        <FileText
          size={30}
          className="mx-auto mb-3 text-[#555555]"
        />

        <p className="text-sm font-medium text-[#cccccc]">
          No documents found
        </p>

        <p className="mt-1 text-xs text-[#777777]">
          Upload a document to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {documents.map((document) => (
        <DocumentCard
          key={document.document_id}
          document={document}
        />
      ))}
    </div>
  );
}
