"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";

interface InputBoxProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

export default function InputBox({
  onSend,
  isLoading,
  placeholder = "Ask anything about your document...",
}: InputBoxProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div className="border-t border-white/[0.06] bg-[#0d0d14] px-4 py-4">
      <div className="max-w-3xl mx-auto">
        <div
          className={`flex gap-3 items-end px-4 py-3 rounded-2xl bg-white/[0.05] border transition-all duration-200 ${
            isLoading
              ? "border-white/[0.05]"
              : "border-white/[0.09] focus-within:border-violet-500/50 focus-within:bg-white/[0.07]"
          }`}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={placeholder}
            rows={1}
            className="flex-1 bg-transparent text-sm text-white/90 placeholder:text-white/25 resize-none outline-none leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ minHeight: "24px", maxHeight: "160px" }}
          />

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
              canSend
                ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-lg shadow-violet-900/40 hover:shadow-violet-900/60 hover:scale-105"
                : "bg-white/[0.05] cursor-not-allowed"
            }`}
          >
            {isLoading ? (
              <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className={canSend ? "text-white" : "text-white/25"}
              >
                <path
                  d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Footer hint */}
        <p className="text-center text-xs text-white/20 mt-2">
          Press{" "}
          <kbd className="px-1 py-0.5 rounded bg-white/[0.08] font-mono text-white/30">
            Enter
          </kbd>{" "}
          to send ·{" "}
          <kbd className="px-1 py-0.5 rounded bg-white/[0.08] font-mono text-white/30">
            Shift+Enter
          </kbd>{" "}
          for new line
        </p>
      </div>
    </div>
  );
}
