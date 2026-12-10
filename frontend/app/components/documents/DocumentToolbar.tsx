
import { Search } from "lucide-react";
import type { DocumentToolbarProps } from "./types";

export default function DocumentToolbar({
  count,
  search,
  onSearchChange,
}: DocumentToolbarProps) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="font-semibold text-[#eeeeee]">
          Indexed documents
        </h3>
        <p className="mt-1 text-xs text-[#777777]">
          {count} {count === 1 ? "document" : "documents"} in your knowledge base
        </p>
      </div>

      <div className="flex w-full items-center gap-2 rounded-lg border border-[#303030] bg-[#151515] px-3 py-2 sm:w-64">
        <Search size={15} className="shrink-0 text-[#777777]" />

        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search documents..."
          className="w-full bg-transparent text-sm text-[#eeeeee] outline-none placeholder:text-[#666666]"
        />
      </div>
    </div>
  );
}
