
import { ShieldCheck } from "lucide-react";

export default function ChatHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#262626] bg-[#0d0d0d] px-6 sm:px-8">
      <div className="flex items-center gap-3">
        <span className="text-[13px] font-medium text-[#e5e5e5]">
          New conversation
        </span>

        <span className="rounded-md border border-[#303030] bg-[#181818] px-2 py-1 text-[11px] text-[#a1a1aa]">
          General
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs text-[#85858d]">
        <ShieldCheck size={15} strokeWidth={1.8} />
        <span>Secure workspace</span>
      </div>
    </header>
  );
}
