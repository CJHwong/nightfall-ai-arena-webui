export function ollamaBaseUrl(): string {
  const url = new URL(process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434");
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error(
      "OLLAMA_BASE_URL must be an HTTP(S) URL without credentials",
    );
  }
  return url.href.replace(/\/$/, "");
}
