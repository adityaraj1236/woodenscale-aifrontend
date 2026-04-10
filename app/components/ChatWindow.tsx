"use client";

import { useEffect, useRef } from "react";
import { Message } from "@/types/chat";
import MessageBubble from "./MessageBubble";

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 px-4">
      {/* Logo */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-2xl shadow-violet-900/50">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-600/20 blur-lg -z-10" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            DocMind Assistant
          </h2>
          <p className="text-white/40 text-sm mt-1 max-w-xs text-center">
            Upload a PDF or CSV, then ask anything. Powered by retrieval-augmented generation.
          </p>
        </div>
      </div>

      {/* Suggestion chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
        {[
          { icon: "", text: "Summarize the key findings" },
          { icon: "", text: "What are the main topics?" },
          { icon: "", text: "Extract all data tables" },
          { icon: "", text: "What conclusions are drawn?" },
        ].map((suggestion) => (
          <div
            key={suggestion.text}
            className="px-4 py-3 rounded-xl border border-white/[0.07] bg-white/[0.03] hover:bg-white/[0.07] hover:border-violet-500/30 transition-all duration-200 cursor-pointer group"
          >
            <span className="text-sm text-white/50 group-hover:text-white/80 transition-colors">
              {suggestion.icon} {suggestion.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, isLoading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 200;

    if (isNearBottom || messages[messages.length - 1]?.isStreaming) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth"
      style={{ scrollbarGutter: "stable" }}
    >
      <div className="max-w-3xl mx-auto">
        {messages.length === 0 ? (
          <div className="h-full min-h-[60vh] flex items-center">
            <EmptyState />
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {/* Loading indicator (only when not yet streaming) */}
            {isLoading &&
              !messages.some((m) => m.isStreaming) && (
                <div className="flex gap-3 mb-6 animate-fadeIn">
                  <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 border border-violet-500/20 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-white/40 italic">
                      Thinking...
                    </span>
                  </div>
                </div>
              )}
          </>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
