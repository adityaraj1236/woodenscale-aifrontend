import { QueryRequest, UploadResponse } from "@/types/chat";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function sendQuery(
  query: string,
  sessionId?: string,
  topK: number = 5
): Promise<{ response: Response; getSessionId: () => string | null }> {
  const body: QueryRequest = {
    query,
    session_id: sessionId,
    top_k: topK,
  };

  const response = await fetch(`${API_BASE}/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Query failed: ${response.statusText}`);
  }

  const getSessionId = () => response.headers.get("X-Session-ID");

  return { response, getSessionId };
}

export async function uploadFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = Math.round((e.loaded / e.total) * 100);
        onProgress(progress);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error("Invalid response from server"));
        }
      } else {
        reject(new Error(`Upload failed: ${xhr.statusText}`));
      }
    });

    xhr.addEventListener("error", () => reject(new Error("Network error during upload")));
    xhr.addEventListener("abort", () => reject(new Error("Upload aborted")));

    xhr.open("POST", `${API_BASE}/upload`);
    xhr.send(formData);
  });
}

export async function startSession(): Promise<string> {
  const response = await fetch(`${API_BASE}/session/start`, {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Failed to start session");
  }

  const data = await response.json();
  return data.session_id;
}

export async function endSession(sessionId: string): Promise<void> {
  await fetch(`${API_BASE}/session/end`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId }),
  });
}