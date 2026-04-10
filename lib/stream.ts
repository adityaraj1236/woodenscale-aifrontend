export async function* streamResponse(
  response: Response
): AsyncGenerator<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      yield chunk;
    }
    // Flush any remaining bytes
    const remaining = decoder.decode();
    if (remaining) yield remaining;
  } finally {
    reader.releaseLock();
  }
}
