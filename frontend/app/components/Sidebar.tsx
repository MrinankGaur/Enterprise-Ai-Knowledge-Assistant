
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BrainCircuit,
  Plus,
  MessageSquare,
  Files,
  LoaderCircle,
} from "lucide-react";

import {
  getConversations,
  type Conversation,
} from "../../lib/api";

export default function Sidebar() {
  const pathname = usePathname();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [historyError, setHistoryError] = useState("");

  const loadConversations = useCallback(async () => {
    try {
      setHistoryError("");
      const result = await getConversations();
      setConversations(result);
    } catch (error) {
      setHistoryError(
        error instanceof Error
          ? error.message
          : "Failed to load conversations"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Restore the active conversation from the URL.
    const params = new URLSearchParams(window.location.search);
    setActiveConversationId(params.get("conversation"));

    void loadConversations();

    // Listen for new conversations and message updates.
    const handleRefresh = () => {
      void loadConversations();
    };

    window.addEventListener(
      "conversations:refresh",
      handleRefresh
    );

    return () => {
      window.removeEventListener(
        "conversations:refresh",
        handleRefresh
      );
    };
  }, [loadConversations]);

  const navigationItems = [
    {
      label: "Chat",
      href: "/",
      icon: MessageSquare,
      active: pathname === "/",
    },
    {
      label: "Documents",
      href: "/documents",
      icon: Files,
      active: pathname.startsWith("/documents"),
    },
  ];

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[#262626] bg-[#0d0d0d] text-[#a1a1aa]">

      {/* Brand */}
      <div className="flex h-18 items-center gap-3 border-b border-[#262626] px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#333333] bg-[#202020]">
          <BrainCircuit
            size={19}
            className="text-[#e5e5e5]"
            strokeWidth={1.7}
          />
        </div>

        <div>
          <h1 className="text-[14px] font-semibold tracking-tight text-[#f5f5f5]">
            Knowledge AI
          </h1>
          <p className="mt-0.5 text-[11px] text-[#71717a]">
            Enterprise Assistant
          </p>
        </div>
      </div>

      {/* New Conversation */}
      <div className="px-4 pb-6 pt-5">
        <Link
          href="/"
          onClick={() => setActiveConversationId(null)}
          className="flex h-10 w-full items-center gap-2.5 rounded-md border border-[#333333] bg-[#1a1a1a] px-3 text-[13px] font-medium text-[#e5e5e5] transition-colors hover:border-[#454545] hover:bg-[#222222]"
        >
          <Plus size={16} strokeWidth={1.8} />
          New conversation
        </Link>
      </div>

      {/* Workspace Navigation */}
      <div className="px-3">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`flex h-9 items-center gap-3 rounded-md border px-3 text-[13px] transition-colors ${
                  item.active
                    ? "border-[#303030] bg-[#202020] font-medium text-[#f5f5f5]"
                    : "border-transparent text-[#a1a1aa] hover:bg-[#191919] hover:text-[#e5e5e5]"
                }`}
              >
                <Icon
                  size={16}
                  strokeWidth={1.8}
                  className={
                    item.active
                      ? "text-[#e5e5e5]"
                      : "text-[#85858d]"
                  }
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Recent Conversations */}
      <div className="mt-9 flex-1 overflow-y-auto px-3">
        <div className="mb-3 flex items-center justify-between px-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
            Recent conversations
          </p>

          <span className="text-[10px] text-[#666666]">
            {conversations.length}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-xs text-[#777777]">
            <LoaderCircle size={14} className="animate-spin" />
            Loading conversations...
          </div>
        ) : historyError ? (
          <div className="px-3 py-4 text-center">
            <p className="text-xs text-[#d99b9b]">
              {historyError}
            </p>

            <button
              onClick={() => void loadConversations()}
              className="mt-2 text-[11px] text-[#aaaaaa] hover:text-white"
            >
              Try again
            </button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#292929] px-3 py-4 text-center">
            <MessageSquare
              size={16}
              className="mx-auto mb-2 text-[#666666]"
              strokeWidth={1.7}
            />

            <p className="text-xs text-[#a1a1aa]">
              No saved conversations
            </p>

            <p className="mt-1 text-[11px] text-[#666666]">
              Your chats will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {conversations.map((conversation) => {
              const isActive =
                activeConversationId === conversation.conversation_id;

              return (
                <Link
                  key={conversation.conversation_id}
                  href={`/?conversation=${conversation.conversation_id}`}
                  onClick={() =>
                    setActiveConversationId(conversation.conversation_id)
                  }
                  title={conversation.title}
                  className={`flex min-h-9 items-center gap-2 rounded-md border px-3 py-2 text-[12px] transition-colors ${
                    isActive
                      ? "border-[#303030] bg-[#202020] text-[#f5f5f5]"
                      : "border-transparent text-[#999999] hover:bg-[#191919] hover:text-[#e5e5e5]"
                  }`}
                >
                  <MessageSquare
                    size={14}
                    className="shrink-0 text-[#85858d]"
                    strokeWidth={1.7}
                  />

                  <span className="min-w-0 flex-1 truncate">
                    {conversation.title}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Workspace Profile */}
      <div className="border-t border-[#262626] p-3">
        <div className="flex items-center gap-3 rounded-md px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#383838] bg-[#242424] text-[11px] font-semibold text-[#e5e5e5]">
            MG
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-medium text-[#e5e5e5]">
              My Workspace
            </p>
            <p className="mt-0.5 text-[11px] text-[#71717a]">
              Personal account
            </p>
          </div>

          <span className="text-[#71717a]">•••</span>
        </div>
      </div>
    </aside>
  );
}
