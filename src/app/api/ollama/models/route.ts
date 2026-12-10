import { ollamaBaseUrl } from "@/lib/server-ollama";

export async function GET(request: Request) {
  try {
    const upstream = await fetch(`${ollamaBaseUrl()}/api/tags`, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
    });
    if (!upstream.ok) {
      return Response.json(
        { error: "Ollama could not list its models" },
        { status: 502 },
      );
    }
    return Response.json(await upstream.json());
  } catch {
    return Response.json({ error: "Could not reach Ollama" }, { status: 502 });
  }
}
