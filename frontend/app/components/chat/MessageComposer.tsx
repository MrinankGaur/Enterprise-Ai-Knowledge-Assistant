
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Paperclip, ArrowUp, LoaderCircle } from "lucide-react";

type MessageComposerProps = {
  question: string;
  loading: boolean;
  onQuestionChange: (value: string) => void;
  onSubmit: () => void;
};

export default function MessageComposer({
  question,
  loading,
  onQuestionChange,
  onSubmit,
}: MessageComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Automatically resize textarea as the user types.
  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [question]);

  return (
    <footer className="shrink-0 bg-[#090909] px-5 pb-5 pt-4 sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* Composer */}
        <div className="rounded-2xl border border-[#34383f] bg-[#17191d] px-4 py-3 transition-colors duration-200 focus-within:border-[#52647d] focus-within:shadow-[0_0_0_2px_rgba(91,119,155,0.10)]">

          {/* Text Input */}
          <textarea
            ref={textareaRef}
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                onSubmit();
              }
            }}
            disabled={loading}
            placeholder="Message Knowledge AI..."
            rows={1}
            className="max-h-45 min-h-10 w-full resize-none overflow-y-auto bg-transparent px-1 py-2 text-[14px] leading-6 text-[#eeeeee] outline-none placeholder:text-[#777d86] disabled:opacity-50"
          />

          {/* Composer Actions */}
          <div className="flex items-center justify-between pt-2">

            <Link
              href="/documents"
              title="Manage documents"
              className="flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium text-[#9298a1] transition-colors hover:bg-[#25282d] hover:text-[#eeeeee]"
            >
              <Paperclip size={15} strokeWidth={1.8} />
              Manage documents
            </Link>

            <button
              type="button"
              onClick={onSubmit}
              disabled={!question.trim() || loading}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eeeeee] text-[#111111] transition-all hover:bg-white disabled:cursor-not-allowed disabled:bg-[#383b40] disabled:text-[#777d86]"
            >
              {loading ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <ArrowUp size={19} strokeWidth={2.5} />
              )}
            </button>

          </div>
        </div>

        {/* Disclaimer */}
        <p className="mt-3 text-center text-[10px] tracking-wide text-[#686d75]">
          Knowledge AI can make mistakes. Verify important information.
        </p>

      </div>
    </footer>
  );
}
