import { getRequestAuthContext } from "@/auth";
import { createServerClient } from "@game-guild/client";
import { NextRequest } from "next/server";

const apiBaseUrl = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080"
).replace(/\/$/, "");

/**
 * Authenticated GET passthrough for blog AI reads (run status, entitlement,
 * conversations) that the browser client needs between SSE frames. Actions in
 * `lib/blogs/actions.ts` own POST/PUT/DELETE; this route covers the read trio
 * without growing the file set of other todos.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ postId: string; aiPath: string[] }> },
) {
  const { token, tenantId } = await getRequestAuthContext();
  if (!token || !tenantId) {
    return Response.json(
      { code: "UNAUTHENTICATED", detail: "You must be signed in." },
      { status: 401 },
    );
  }

  const { postId, aiPath } = await context.params;
  const suffix = (aiPath ?? []).map(encodeURIComponent).join("/");
  const query = request.nextUrl.search;
  const client = createServerClient({
    baseUrl: apiBaseUrl,
    auth: { getAccessToken: () => Promise.resolve(token) },
    tenant: { getTenantId: () => Promise.resolve(tenantId) },
  });
  const result = await client.requestRaw<string>({
    method: "GET",
    path: `/api/social/blog/posts/${encodeURIComponent(postId)}/ai${suffix ? `/${suffix}` : ""}${query}`,
    responseType: "text",
    cache: "no-store",
    signal: request.signal,
  });

  if (!result.ok) {
    return new Response(result.error.detail ?? result.error.message, {
      status: result.error.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(result.data.data, {
    status: result.data.status,
    headers: { "Content-Type": "application/json" },
  });
}
