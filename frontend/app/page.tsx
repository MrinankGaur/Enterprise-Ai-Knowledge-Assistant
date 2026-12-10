"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

import {
  askQuestion,
  createConversation,
  addMessage,
  getConversation,
} from "../lib/api";

import type { Message } from "./components/chat/types";

import ChatHeader from "./components/chat/ChatHeader";
import WelcomeScreen from "./components/chat/WelcomeScreen";
import MessageList from "./components/chat/MessageList";
import MessageComposer from "./components/chat/MessageComposer";

function HomeContent() {
  const searchParams = useSearchParams();
  const selectedConversationId = searchParams.get("conversation");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Restore a conversation whenever its URL changes.
  useEffect(() => {
    let cancelled = false;

    async function restoreConversation() {
      if (!selectedConversationId) {
        setConversationId(null);
        setMessages([]);
        setRestoring(false);
        return;
      }

      setRestoring(true);
      setMessages([]);
      setConversationId(selectedConversationId);

      try {
        const conversation = await getConversation(selectedConversationId);

        if (cancelled) return;

        const restoredMessages: Message[] = conversation.messages.map(
          (message, index) => ({
            id: index + 1,
            role: message.role,
            content: message.content,
            sources: message.sources ?? undefined,
          })
        );

        setMessages(restoredMessages);
      } catch (error) {
        if (cancelled) return;

        setMessages([
          {
            id: Date.now(),
            role: "assistant",
            content:
              error instanceof Error
                ? `Could not load this conversation: ${error.message}`
                : "Could not load this conversation.",
            isError: true,
          },
        ]);
      } finally {
        if (!cancelled) {
          setRestoring(false);
        }
      }
    }

    restoreConversation();

    return () => {
      cancelled = true;
    };
  }, [selectedConversationId]);

  // Scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function handleSubmit() {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading || restoring) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setLoading(true);

    let newlyCreatedConversationId: string | null = null;

    try {
      // 1. Create a conversation if this is the first message.
      let activeConversationId = conversationId;

      if (!activeConversationId) {
        const conversation = await createConversation();

        activeConversationId = conversation.conversation_id;
        newlyCreatedConversationId = activeConversationId;

        setConversationId(activeConversationId);

        window.dispatchEvent(new Event("conversations:refresh"));
      }

      // 2. Save the user's message.
      await addMessage(activeConversationId, {
        role: "user",
        content: trimmedQuestion,
      });

      // 3. Get the AI response from the existing RAG pipeline.
      const response = await askQuestion(trimmedQuestion);

      // 4. Display the assistant's response.
      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.answer,
        sources: response.sources,
      };

      setMessages((previous) => [...previous, assistantMessage]);

      // 5. Save the assistant's response and retrieved sources.
      try {
        await addMessage(activeConversationId, {
          role: "assistant",
          content: response.answer,
          sources: response.sources,
        });

        window.dispatchEvent(new Event("conversations:refresh"));
      } catch (saveError) {
        const persistenceError: Message = {
          id: Date.now() + 2,
          role: "assistant",
          content:
            "Your answer was generated, but could not be saved to conversation history. " +
            (saveError instanceof Error ? saveError.message : ""),
          isError: true,
        };

        setMessages((previous) => [...previous, persistenceError]);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now() + 3,
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        isError: true,
      };

      setMessages((previous) => [...previous, errorMessage]);
    } finally {
      // Update the URL only after saving has finished.
      // This allows the conversation to be restored after a refresh.
      if (newlyCreatedConversationId) {
        window.history.replaceState(
          null,
          "",
          `/?conversation=${newlyCreatedConversationId}`
        );
      }

      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#090909]">
      <ChatHeader />

      <main className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-8">
        <div
          className={`mx-auto flex min-h-full w-full max-w-3xl flex-col ${
            messages.length === 0
              ? "justify-center py-10"
              : "justify-start py-10"
          }`}
        >
          {restoring ? (
            <div className="flex flex-1 items-center justify-center text-sm text-[#777777]">
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <WelcomeScreen onSelectPrompt={setQuestion} />
          ) : (
            <MessageList
              messages={messages}
              loading={loading}
              endRef={messagesEndRef}
            />
          )}
        </div>
      </main>

      <MessageComposer
        question={question}
        loading={loading || restoring}
        onQuestionChange={setQuestion}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-0 flex-1 items-center justify-center bg-[#090909] text-sm text-[#777777]">
          Loading chat...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}