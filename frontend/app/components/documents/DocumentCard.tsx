
import {
  FileText,
  FileSpreadsheet,
  File,
  Braces,
} from "lucide-react";

import type { DocumentCardProps } from "./types";

function getFileStyle(fileType: string) {
  switch (fileType.toLowerCase()) {
    case "pdf":
      return {
        Icon: FileText,
        icon: "text-[#e58b8b]",
        iconBg: "bg-[#291b1b]",
        badge: "border-[#493030] bg-[#291b1b] text-[#e58b8b]",
      };

    case "docx":
      return {
        Icon: FileText,
        icon: "text-[#8bb8e8]",
        iconBg: "bg-[#192638]",
        badge: "border-[#2d4058] bg-[#192638] text-[#8bb8e8]",
      };

    case "txt":
      return {
        Icon: FileText,
        icon: "text-[#b5bdc8]",
        iconBg: "bg-[#20242a]",
        badge: "border-[#353b44] bg-[#20242a] text-[#b5bdc8]",
      };

    case "csv":
      return {
        Icon: FileSpreadsheet,
        icon: "text-[#a8c58e]",
        iconBg: "bg-[#20251e]",
        badge: "border-[#394532] bg-[#20251e] text-[#a8c58e]",
      };

    case "json":
      return {
        Icon: Braces,
        icon: "text-[#d7b77e]",
        iconBg: "bg-[#292318]",
        badge: "border-[#493c28] bg-[#292318] text-[#d7b77e]",
      };

    default:
      return {
        Icon: File,
        icon: "text-[#b5b5b5]",
        iconBg: "bg-[#222222]",
        badge: "border-[#383838] bg-[#222222] text-[#b5b5b5]",
      };
  }
}

export default function DocumentCard({ document }: DocumentCardProps) {
  const style = getFileStyle(document.file_type);
  const Icon = style.Icon;

  return (
    <div className="group rounded-xl border border-[#292929] bg-[#111111] p-5 transition duration-200 hover:border-[#484848] hover:bg-[#151515]">
      <div className="mb-5 flex items-start justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/5 ${style.iconBg}`}
        >
          <Icon size={20} className={style.icon} />
        </div>

        <span
          className={`rounded-md border px-2 py-1 text-[10px] font-medium uppercase tracking-wider ${style.badge}`}
        >
          {document.file_type}
        </span>
      </div>

      <div className="min-w-0">
        <h4
          title={document.filename}
          className="truncate text-sm font-medium text-[#eeeeee]"
        >
          {document.filename}
        </h4>

        <p
          title={document.document_id}
          className="mt-1 truncate text-[11px] text-[#666666]"
        >
          ID: {document.document_id}
        </p>
      </div>

      <div className="mt-5 border-t border-[#252525] pt-3">
        <p className="text-xs text-[#777777]">
          Uploaded{" "}
          <span className="text-[#b0b0b0]">
            {new Date(document.uploaded_at).toLocaleDateString()}
          </span>
        </p>
      </div>
    </div>
  );
}
