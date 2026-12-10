
import {
  AlertCircle,
  FileText,
  BookOpen,
} from "lucide-react";

import type { Message } from "./types";

type ChatMessageProps = {
  message: Message;
};

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex w-full ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {isUser ? (
        /* User Message */
        <div className="max-w-[80%] rounded-2xl border border-[#383838] bg-[#292929] px-5 py-3.5 text-[14px] leading-7 text-[#f0f0f0] whitespace-pre-wrap">
          {message.content}
        </div>
      ) : (
        /* AI Response */
        <div className="w-full max-w-full">
          <div
            className={`rounded-xl border px-5 py-4 text-[14px] leading-7 whitespace-pre-wrap ${
              message.isError
                ? "border-[#493737] bg-[#211a1a] text-[#e6caca]"
                : "border-[#29394d] bg-[#151e2b] text-[#e5eaf2]"
            }`}
          >
            {message.isError && (
              <AlertCircle
                size={15}
                className="mb-1 mr-2 inline text-[#d99b9b]"
              />
            )}

            {message.content}
          </div>

          {/* Retrieved Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-medium text-[#a1a1aa]">
                <BookOpen size={14} />

                <span>Sources</span>

                <span className="text-[#666666]">
                  ({message.sources.length})
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {message.sources.map((source, index) => (
                  <div
                    key={`${source.document_id}-${source.page}-${index}`}
                    className="flex items-center gap-2.5 rounded-lg border border-[#303030] bg-[#141414] px-3 py-2.5 transition-colors hover:border-[#505050]"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#222222]">
                      <FileText
                        size={14}
                        className="text-[#a1a1aa]"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="max-w-47.5 truncate text-xs font-medium text-[#dedede]">
                        {source.filename}
                      </p>

                      <p className="mt-0.5 text-[10px] text-[#777777]">
                        {source.page != null
                          ? `Page ${source.page}`
                          : "Document source"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
