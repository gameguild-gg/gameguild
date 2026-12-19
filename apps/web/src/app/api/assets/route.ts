import { getToken } from "@/auth";
import { createServerClient } from "@game-guild/client";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
}

function assetClient(token: string) {
  return createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
  });
}

function upstreamResponse<T>(result: Awaited<ReturnType<ReturnType<typeof assetClient>["requestRaw"]>>): Response {
  if (!result.ok) {
    return NextResponse.json(
      result.error.metadata?.problem ?? { error: result.error.message },
      { status: result.error.status, headers: { "cache-control": "no-store" } },
    );
  }
  if (result.data.status === 204 || result.data.status === 304) {
    return new Response(null, { status: result.data.status, headers: { "cache-control": "no-store" } });
  }
  return NextResponse.json(result.data.data as T, {
    status: result.data.status,
    headers: { "cache-control": "no-store" },
  });
}

export async function GET(request: NextRequest): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const resourceType = request.nextUrl.searchParams.get("resourceType")?.trim();
  const resourceId = request.nextUrl.searchParams.get("resourceId")?.trim();
  if (!resourceType || !resourceId) {
    return NextResponse.json({ error: "resourceType and resourceId are required." }, { status: 400 });
  }

  const result = await assetClient(token).requestRaw<Array<{ displayName?: string | null }>>({
    method: "GET",
    path: "/v1/assets",
    params: { parentType: resourceType, parentId: resourceId },
    cache: "no-store",
    signal: request.signal,
  });
  if (!result.ok) return upstreamResponse(result);
  const assets = result.data.data;
  const search = request.nextUrl.searchParams.get("search")?.trim().toLowerCase();
  const filtered = search
    ? assets.filter((asset) => asset.displayName?.toLowerCase().includes(search))
    : assets;
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get("limit")) || 200, 1), 500);
  return NextResponse.json({ items: filtered.slice(0, limit) }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: NextRequest): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const params: Record<string, string> = {};
  for (const name of [
    "displayName",
    "accessPolicy",
    "parentResourceType",
    "parentResourceId",
    "folderId",
    "referenceId",
  ]) {
    const value = request.nextUrl.searchParams.get(name);
    if (value) params[name] = value;
  }
  const result = await assetClient(token).requestRaw<unknown>({
    method: "POST",
    path: "/v1/assets",
    params,
    body: await request.formData(),
    cache: "no-store",
    signal: request.signal,
  });
  return upstreamResponse(result);
}
