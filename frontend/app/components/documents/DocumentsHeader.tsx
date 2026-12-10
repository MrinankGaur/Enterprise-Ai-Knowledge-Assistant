
import { RefreshCw } from "lucide-react";
import type { DocumentsHeaderProps } from "./types";

export default function DocumentsHeader({
  loading,
  onRefresh,
}: DocumentsHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#262626] bg-[#0d0d0d] px-6 sm:px-8">
      <div>
        <h1 className="text-sm font-semibold text-[#eeeeee]">
          Document Library
        </h1>
        <p className="text-xs text-[#777777]">
          Manage your knowledge base
        </p>
      </div>

      <button
        onClick={onRefresh}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg border border-[#303030] bg-[#151515] px-3 py-2 text-sm text-[#b5b5b5] transition hover:bg-[#222222] hover:text-white disabled:opacity-50"
      >
        <RefreshCw
          size={14}
          className={loading ? "animate-spin" : ""}
        />
        Refresh
      </button>
    </header>
  );
}
