# DocMind — AI Document Assistant

A production-grade Next.js frontend for a RAG-powered document Q&A system.

## Features

- 🚀 **Streaming responses** — tokens appear in real-time as the LLM generates them
- 📄 **File upload** — drag & drop PDF/CSV with progress tracking
- 💬 **Chat history** — multiple sessions stored in memory
- 🔑 **Session handling** — `session_id` persisted in `localStorage`, sent with every query
- 🎨 **Dark UI** — clean, ChatGPT-like interface with Tailwind CSS
- 📝 **Markdown rendering** — code blocks, headers, lists, inline code — all rendered natively

## Project Structure

```
/app
  layout.tsx          — Root layout (fonts, metadata)
  page.tsx            — Main orchestrator (state + handlers)
  globals.css         — Tailwind base + markdown + animations
  /components
    Sidebar.tsx        — New Chat, session list, file indicator
    ChatWindow.tsx     — Scrollable message list + empty state
    MessageBubble.tsx  — User/assistant bubbles + markdown
    InputBox.tsx       — Auto-resizing textarea + send button
    FileUpload.tsx     — Drag & drop + progress + status
/lib
  api.ts              — sendQuery(), uploadFile()
  stream.ts           — streamResponse() async generator
/types
  chat.ts             — Message, ChatSession, UploadState types
```

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure backend URL**
   ```bash
   cp .env.local.example .env.local
   # Edit NEXT_PUBLIC_API_URL to point at your FastAPI backend
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Backend API Contract

### POST /upload
```
Content-Type: multipart/form-data
Body: { file: File }
Response: { message: string, file: string, status: string }
```

### POST /query
```
Content-Type: application/json
Body: { query: string, session_id?: string, top_k?: number }
Response: text/plain stream
Headers: X-Session-ID: <session_id>
```

## Streaming Implementation

The `streamResponse()` function in `lib/stream.ts` uses the native `ReadableStream` API:

```ts
const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  yield decoder.decode(value, { stream: true });
}
```

The `page.tsx` consumes this async generator and appends tokens to the assistant message in real-time using React state.

## Customization

- **API base URL**: Set `NEXT_PUBLIC_API_URL` in `.env.local`
- **top_k**: Adjust the default in `lib/api.ts` (currently `5`)
- **File size limit**: Change `50 * 1024 * 1024` in `FileUpload.tsx`
- **Accepted types**: Edit `ACCEPTED_TYPES` / `ACCEPTED_EXTENSIONS` in `FileUpload.tsx`


![App Screenshot](assets/screenshot1.png)
![App Screenshot](assets/screenshot2.png)
