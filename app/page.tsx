"use client";

import { useState, useCallback, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import InputBox from "./components/InputBox";
import FileUpload from "./components/FileUpload";
import { Message, ChatSession } from "@/types/chat";
import { sendQuery, startSession, endSession } from "@/lib/api";  // ← updated
import { streamResponse } from "@/lib/stream";

const SESSION_STORAGE_KEY = "docmind_session_id";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function Home() {
  const [messages, setMessages]           = useState<Message[]>([]);
  const [sessions, setSessions]           = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [sessionId, setSessionId]         = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading]         = useState(false);
  const [uploadedFile, setUploadedFile]   = useState<string | undefined>();
  const [error, setError]                 = useState<string | null>(null);

useEffect(() => {
  const stored = localStorage.getItem(SESSION_STORAGE_KEY);

  if (stored) {
    //  DO NOT TRUST blindly
    startSession()
      .then((newSessionId) => {
        setSessionId(newSessionId);
        localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
      });
  } else {
    startSession()
      .then((newSessionId) => {
        setSessionId(newSessionId);
        localStorage.setItem(SESSION_STORAGE_KEY, newSessionId);
      });
  }
}, []);


  const handleNewChat = useCallback(async () => {

    // end current Redis session
    if (sessionId) {
      await endSession(sessionId).catch((err) =>
        console.error("Failed to end session:", err)
      );
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }

    // save current messages into sidebar history
    if (messages.length > 0 && activeSessionId) {
      setSessions((prev) => {
        const exists = prev.find((s) => s.id === activeSessionId);
        if (exists) {
          return prev.map((s) =>
            s.id === activeSessionId ? { ...s, messages } : s
          );
        }
        return [
          ...prev,
          {
            id: activeSessionId,
            messages,
            createdAt: new Date(),
            title: messages[0]?.content.slice(0, 40),
          },
        ];
      });
    }

    // create a fresh Redis session for the new chat
    try {
      const newRedisSessionId = await startSession();
      const newId             = generateId();

      setActiveSessionId(newId);
      setMessages([]);
      setSessionId(newRedisSessionId);
      localStorage.setItem(SESSION_STORAGE_KEY, newRedisSessionId);
      setError(null);
    } catch (err) {
      console.error("Failed to create new session:", err);
    }

  }, [messages, activeSessionId, sessionId]);

  // ── Select existing session from sidebar ──────────────────────────────────
  const handleSelectSession = useCallback(
    (id: string) => {
      // save current messages first
      if (messages.length > 0 && activeSessionId) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId ? { ...s, messages } : s
          )
        );
      }

      const session = sessions.find((s) => s.id === id);
      if (session) {
        setActiveSessionId(id);
        setMessages(session.messages);
      }
    },
    [messages, activeSessionId, sessions]
  );

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = useCallback(
    async (text: string) => {
      if (isLoading) return;
      setError(null);

      const userMessage: Message = {
        id:        generateId(),
        role:      "user",
        content:   text,
        timestamp: new Date(),
      };

      const assistantMessageId = generateId();
      const assistantMessage: Message = {
        id:          assistantMessageId,
        role:        "assistant",
        content:     "",
        timestamp:   new Date(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setIsLoading(true);

      try {
        const { response, getSessionId } = await sendQuery(text, sessionId);

        // update session ID from response header if backend rotated it
        const returnedSessionId = getSessionId();
        if (returnedSessionId && returnedSessionId !== sessionId) {
          setSessionId(returnedSessionId);
          localStorage.setItem(SESSION_STORAGE_KEY, returnedSessionId);
        }

        // stream response chunks
        let accumulated = "";
        for await (const chunk of streamResponse(response)) {
          accumulated += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: accumulated, isStreaming: true }
                : msg
            )
          );
        }

        // mark streaming complete
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: accumulated, isStreaming: false }
              : msg
          )
        );

      } catch (err) {
        const errorText =
          err instanceof Error ? err.message : "Something went wrong";
        setError(errorText);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: ` Error: ${errorText}`, isStreaming: false }
              : msg
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, sessionId]
  );

  // ── Upload complete ───────────────────────────────────────────────────────
  const handleUploadComplete = useCallback((filename: string) => {
    setUploadedFile(filename);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-[#0d0d14] text-white overflow-hidden">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        uploadedFile={uploadedFile}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <FileUpload onUploadComplete={handleUploadComplete} />

        {error && (
          <div className="mx-4 mt-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 animate-fadeIn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-red-400 flex-shrink-0">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
              <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400/50 hover:text-red-400 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}

        <ChatWindow messages={messages} isLoading={isLoading} />

        <InputBox
          onSend={handleSend}
          isLoading={isLoading}
          placeholder={
            uploadedFile
              ? `Ask anything about ${uploadedFile}...`
              : "Upload a document first, then ask anything..."
          }
        />
      </div>
    </div>
  );
}