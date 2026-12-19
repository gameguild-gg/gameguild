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

function proxy(result: Awaited<ReturnType<ReturnType<typeof assetClient>["requestRaw"]>>): Response {
  if (!result.ok) {
    return NextResponse.json(
      result.error.metadata?.problem ?? { error: result.error.message },
      { status: result.error.status, headers: { "cache-control": "no-store" } },
    );
  }
  if (result.data.status === 204 || result.data.status === 304) {
    return new Response(null, { status: result.data.status, headers: { "cache-control": "no-store" } });
  }
  return NextResponse.json(result.data.data, {
    status: result.data.status,
    headers: { "cache-control": "no-store" },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ assetId: string }> },
): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { assetId } = await params;
  const includeContent = request.nextUrl.searchParams.get("includeContent") !== "false";
  const result = await assetClient(token).requestRaw<unknown>({
    method: "GET",
    path: `/v1/assets/${encodeURIComponent(assetId)}`,
    params: { includeContent },
    cache: "no-store",
    signal: request.signal,
  });
  return proxy(result);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ assetId: string }> },
): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { assetId } = await params;
  const result = await assetClient(token).requestRaw<unknown>({
    method: "DELETE",
    path: `/v1/assets/${encodeURIComponent(assetId)}`,
    cache: "no-store",
    signal: request.signal,
  });
  return proxy(result);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ assetId: string }> },
): Promise<Response> {
  const token = await getToken();
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { assetId } = await params;
  const body: unknown = await request.json();
  const result = await assetClient(token).requestRaw<unknown>({
    method: "PATCH",
    path: `/v1/assets/${encodeURIComponent(assetId)}`,
    body,
    cache: "no-store",
    signal: request.signal,
  });
  return proxy(result);
}
