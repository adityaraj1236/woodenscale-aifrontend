"use client";

import { useState } from "react";
import { ChatSession } from "@/types/chat";

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  uploadedFile?: string;
}

export default function Sidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  uploadedFile,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={`flex flex-col h-full bg-[#0a0a0f] border-r border-white/[0.06] transition-all duration-300 ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06]">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 12h6M12 9v6M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-sm font-semibold text-white/90 tracking-tight">
              DocMind
            </span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/40 hover:text-white/70 transition-colors ml-auto"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d={isCollapsed ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] hover:border-violet-500/40 text-white/80 hover:text-white transition-all duration-200 group ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className="flex-shrink-0 text-violet-400 group-hover:text-violet-300"
          >
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          {!isCollapsed && (
            <span className="text-sm font-medium">New Chat</span>
          )}
        </button>
      </div>

      {/* Uploaded File Indicator */}
      {uploadedFile && !isCollapsed && (
        <div className="mx-3 mb-2 px-3 py-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20">
          <div className="flex items-center gap-2">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              className="text-violet-400 flex-shrink-0"
            >
              <path
                d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <polyline
                points="14,2 14,8 20,8"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <div className="min-w-0">
              <p className="text-xs text-violet-300 font-medium truncate">
                {uploadedFile}
              </p>
              <p className="text-xs text-violet-400/60">Active document</p>
            </div>
          </div>
        </div>
      )}

      {/* Chat History */}
      {!isCollapsed && sessions.length > 0 && (
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <p className="text-xs text-white/30 font-medium uppercase tracking-widest px-1 mb-2 mt-2">
            Recent
          </p>
          <div className="flex flex-col gap-1">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-150 truncate ${
                  activeSessionId === session.id
                    ? "bg-violet-500/20 text-violet-200 border border-violet-500/30"
                    : "text-white/50 hover:text-white/80 hover:bg-white/[0.05]"
                }`}
              >
                {session.title ||
                  session.messages[0]?.content.slice(0, 30) + "..." ||
                  "New conversation"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Spacer */}
      {!isCollapsed && sessions.length === 0 && <div className="flex-1" />}

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-white/[0.06]">
          <p className="text-xs text-white/20 text-center">
            Powered by RAG · DocMind v1.0
          </p>
        </div>
      )}
    </aside>
  );
}
