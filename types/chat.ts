export type Role = "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  createdAt: Date;
  title?: string;
}

export interface UploadState {
  status: "idle" | "uploading" | "processing" | "done" | "error";
  filename?: string;
  progress?: number;
  error?: string;
}

export interface QueryRequest {
  query: string;
  session_id?: string;
  top_k?: number;
}

export interface UploadResponse {
  message: string;
  file: string;
  status: string;
}
