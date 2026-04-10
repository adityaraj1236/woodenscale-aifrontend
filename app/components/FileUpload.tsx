"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { UploadState } from "@/types/chat";
import { uploadFile } from "@/lib/api";

interface FileUploadProps {
  onUploadComplete: (filename: string) => void;
}

export default function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [isDragging, setIsDragging] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ACCEPTED_TYPES = ["application/pdf", "text/csv"];
  const ACCEPTED_EXTENSIONS = [".pdf", ".csv"];

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type) && !ACCEPTED_EXTENSIONS.some(ext => file.name.endsWith(ext))) {
      return "Only PDF and CSV files are allowed.";
    }
    if (file.size > 50 * 1024 * 1024) {
      return "File size must be under 50MB.";
    }
    return null;
  };

  const processFile = async (file: File) => {
    const error = validateFile(file);
    if (error) {
      setState({ status: "error", error });
      return;
    }

    setState({ status: "uploading", filename: file.name, progress: 0 });

    try {
      await uploadFile(file, (progress) => {
        setState((prev) => ({ ...prev, progress }));
      });

      setState({ status: "processing", filename: file.name });

      // Simulate brief processing state
      await new Promise((r) => setTimeout(r, 1000));

      setState({ status: "done", filename: file.name });
      onUploadComplete(file.name);

      // Collapse after success
      setTimeout(() => setIsExpanded(false), 2000);
    } catch (err) {
      setState({
        status: "error",
        error: err instanceof Error ? err.message : "Upload failed",
      });
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset input
    e.target.value = "";
  };

  const reset = () => {
    setState({ status: "idle" });
  };

  const statusConfig = {
    idle: null,
    uploading: {
      icon: "",
      label: "Uploading...",
      color: "text-blue-400",
    },
    processing: {
      icon: "",
      label: "Processing document...",
      color: "text-amber-400",
    },
    done: {
      icon: "",
      label: "Ready to query",
      color: "text-emerald-400",
    },
    error: {
      icon: "",
      label: state.error || "Upload failed",
      color: "text-red-400",
    },
  };

  const currentStatus = statusConfig[state.status];

  return (
    <div className="border-b border-white/[0.06] bg-[#0a0a0f]">
      {/* Collapsed toggle bar */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.03] transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className="text-violet-400"
          >
            <path
              d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-xs font-medium text-white/50">
            {state.status === "done"
              ? ` ${state.filename}`
              : "Upload Document"}
          </span>
          {state.status === "done" && (
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Active
            </span>
          )}
          {(state.status === "uploading" || state.status === "processing") && (
            <div className="w-3 h-3 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
          )}
        </div>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          className={`text-white/30 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Expanded upload area */}
      {isExpanded && (
        <div className="px-4 pb-4 animate-fadeIn">
          {state.status === "idle" || state.status === "error" ? (
            <>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 py-8 ${
                  isDragging
                    ? "border-violet-500 bg-violet-500/10"
                    : "border-white/[0.1] hover:border-violet-500/50 hover:bg-white/[0.03]"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-white/50">
                    <path
                      d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm text-white/60 font-medium">
                    Drop your file here or{" "}
                    <span className="text-violet-400">browse</span>
                  </p>
                  <p className="text-xs text-white/30 mt-1">
                    PDF or CSV · Max 50MB
                  </p>
                </div>

                {state.status === "error" && (
                  <p className="text-xs text-red-400 text-center px-4">
                     {state.error}
                  </p>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </>
          ) : (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="text-xl">{currentStatus?.icon}</div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white/80 truncate">
                      {state.filename}
                    </p>
                    <p className={`text-xs ${currentStatus?.color}`}>
                      {currentStatus?.label}
                    </p>
                  </div>
                </div>

                {(state.status === "done" || state.status === "error") && (
                  <button
                    onClick={reset}
                    className="flex-shrink-0 text-xs text-white/30 hover:text-white/60 transition-colors"
                  >
                    Replace
                  </button>
                )}
              </div>

              {/* Progress bar */}
              {state.status === "uploading" && (
                <div className="mt-3">
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
                      style={{ width: `${state.progress ?? 0}%` }}
                    />
                  </div>
                  <p className="text-right text-xs text-white/30 mt-1">
                    {state.progress}%
                  </p>
                </div>
              )}

              {state.status === "processing" && (
                <div className="mt-3">
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 animate-pulse w-3/4" />
                  </div>
                  <p className="text-xs text-white/30 mt-1">
                    Embedding document chunks...
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
