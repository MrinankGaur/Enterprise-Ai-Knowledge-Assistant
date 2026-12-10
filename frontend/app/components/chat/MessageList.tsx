
import { LoaderCircle } from "lucide-react";
import ChatMessage from "./ChatMessage";
import type { Message } from "./types";

type MessageListProps = {
  messages: Message[];
  loading: boolean;
  endRef: React.RefObject<HTMLDivElement | null>;
};

export default function MessageList({
  messages,
  loading,
  endRef,
}: MessageListProps) {
  return (
    <div className="space-y-8">
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}

      {loading && (
        <div className="flex justify-start">
          <div className="flex items-center gap-3 rounded-lg border border-[#292929] bg-[#111111] px-4 py-3 text-xs text-[#a1a1aa]">
            <LoaderCircle
              size={16}
              className="animate-spin text-[#b0b0b0]"
            />
            Searching documents and generating answer...
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
