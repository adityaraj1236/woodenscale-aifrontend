"use client";

import { Message } from "@/types/chat";
import { useEffect, useRef } from "react";

interface MessageBubbleProps {
  message: Message;
}

// Lightweight markdown renderer - no external deps
function renderMarkdown(text: string): string {
  return text
    // Code blocks (``` ... ```)
    .replace(
      /```(\w+)?\n?([\s\S]*?)```/g,
      (_, lang, code) =>
        `<pre class="code-block"><code class="language-${lang || "text"}">${escapeHtml(code.trim())}</code></pre>`
    )
    // Inline code
    .replace(
      /`([^`]+)`/g,
      '<code class="inline-code">$1</code>'
    )
    // Bold
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>')
    // Unordered lists
    .replace(/^[-*] (.+)$/gm, '<li class="md-li">$1</li>')
    .replace(/(<li[\s\S]*?<\/li>)/g, '<ul class="md-ul">$1</ul>')
    // Ordered lists
    .replace(/^\d+\. (.+)$/gm, '<li class="md-li-ordered">$1</li>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="md-hr" />')
    // Links
    .replace(
      /\[(.+?)\]\((.+?)\)/g,
      '<a href="$2" target="_blank" rel="noopener" class="md-link">$1</a>'
    )
    .replace(/\n\n/g, '</p><p class="md-p">')
    // Single newlines
    .replace(/\n/g, "<br />");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      // Highlight any code blocks if needed (could hook into prism here)
    }
  }, [message.content]);

  if (isUser) {
    return (
      <div className="flex justify-end mb-6 group animate-fadeIn">
        <div className="flex flex-col items-end gap-1 max-w-[75%]">
          <div className="px-4 py-3 rounded-2xl rounded-tr-sm bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white text-sm leading-relaxed shadow-lg shadow-violet-900/30">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          <span className="text-xs text-white/20 opacity-0 group-hover:opacity-100 transition-opacity pr-1">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-6 group animate-fadeIn">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 border border-violet-500/20 flex items-center justify-center mt-0.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
            stroke="url(#grad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-violet-400">DocMind</span>
          {message.isStreaming && (
            <span className="flex gap-0.5 items-center">
              <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce [animation-delay:0ms]" />
              <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce [animation-delay:150ms]" />
              <span className="w-1 h-1 rounded-full bg-violet-400 animate-bounce [animation-delay:300ms]" />
            </span>
          )}
        </div>
        <div
          ref={contentRef}
          className="text-sm text-white/85 leading-relaxed markdown-body"
          dangerouslySetInnerHTML={{
            __html: message.content
              ? `<p class="md-p">${renderMarkdown(message.content)}</p>`
              : "",
          }}
        />
        {!message.isStreaming && (
          <span className="text-xs text-white/20 opacity-0 group-hover:opacity-100 transition-opacity">
            {formatTime(message.timestamp)}
          </span>
        )}
      </div>
    </div>
  );
}
