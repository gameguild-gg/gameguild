import { getToken } from "@/auth";
import { createServerClient } from "@game-guild/client";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FORWARDED_RESPONSE_HEADERS = [
  "accept-ranges",
  "content-length",
  "content-range",
  "content-type",
  "etag",
  "last-modified",
] as const;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ assetId: string }> },
): Promise<Response> {
  const token = await getToken();
  if (!token) {
    return NextResponse.json(
      { error: "You must be signed in to view this media." },
      { status: 401 },
    );
  }

  const { assetId } = await params;
  const apiBaseUrl = (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080"
  ).replace(/\/$/, "");
  const transform = request.nextUrl.searchParams.get("transform");
  const range = request.headers.get("range");
  const client = createServerClient({
    baseUrl: apiBaseUrl,
    auth: { getAccessToken: () => Promise.resolve(token) },
  });
  const result = await client.requestRaw<ReadableStream<Uint8Array> | null>({
    method: "GET",
    path: `/api/assets/${encodeURIComponent(assetId)}/content`,
    params: transform ? { transform } : undefined,
    headers: range ? { range } : undefined,
    responseType: "stream",
    redirect: "follow",
    cache: "no-store",
    signal: request.signal,
  });

  const headers = new Headers();
  if (result.ok) {
    for (const name of FORWARDED_RESPONSE_HEADERS) {
      const value = result.data.headers.get(name);
      if (value) headers.set(name, value);
    }
  }
  headers.set("cache-control", "private, max-age=300");
  headers.set("x-content-type-options", "nosniff");

  if (!result.ok) {
    return NextResponse.json(
      result.error.metadata?.problem ?? { error: result.error.message },
      { status: result.error.status, headers },
    );
  }

  return new Response(result.data.data, {
    status: result.data.status,
    headers,
  });
}
