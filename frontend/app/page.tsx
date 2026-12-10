
"use client";

import { useState, useRef, useEffect } from "react";

import { askQuestion } from "../lib/api";

import type { Message } from "./components/chat/types";

import ChatHeader from "./components/chat/ChatHeader";
import WelcomeScreen from "./components/chat/WelcomeScreen";
import MessageList from "./components/chat/MessageList";
import MessageComposer from "./components/chat/MessageComposer";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function handleSubmit() {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await askQuestion(trimmedQuestion);

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.answer,
        sources: response.sources,
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        isError: true,
      };

      setMessages((previous) => [...previous, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#090909]">
      <ChatHeader />

      {/* Conversation Area */}
      <main className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-8">
        <div
          className={`mx-auto flex min-h-full w-full max-w-3xl flex-col ${
            messages.length === 0
              ? "justify-center py-10"
              : "justify-start py-10"
          }`}
        >
          {messages.length === 0 ? (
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
        loading={loading}
        onQuestionChange={setQuestion}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
