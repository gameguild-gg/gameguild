import { getRequestAuthContext } from "@/auth";
import { createServerClient } from "@game-guild/client";
import { NextRequest } from "next/server";

const apiBaseUrl = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080"
).replace(/\/$/, "");

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ courseId: string; contentId: string; runId: string }>;
  },
) {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) {
    return Response.json(
      { code: "UNAUTHENTICATED", detail: "You must be signed in." },
      { status: 401 },
    );
  }

  const { courseId, contentId, runId } = await context.params;
  const lastEventId = request.headers.get("last-event-id");
  const client = createServerClient({
    baseUrl: apiBaseUrl,
    auth: { getAccessToken: () => Promise.resolve(token) },
    tenant: { getTenantId: () => Promise.resolve(tenantId) },
  });
  const result = await client.requestRaw<ReadableStream<Uint8Array> | null>({
    method: "GET",
    path: `/v1/courses/${encodeURIComponent(courseId)}/content/${encodeURIComponent(contentId)}/authoring/ai/runs/${encodeURIComponent(runId)}/stream`,
    headers: {
      Accept: "text/event-stream",
      ...(lastEventId ? { "Last-Event-ID": lastEventId } : {}),
    },
    responseType: "stream",
    cache: "no-store",
    signal: request.signal,
  });

  if (!result.ok || !result.data.data) {
    return Response.json(
      { code: "AI_STREAM_UNAVAILABLE", detail: "The AI stream is unavailable." },
      { status: result.ok ? 502 : result.error.status || 502 },
    );
  }

  return new Response(result.data.data, {
    status: result.data.status,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
