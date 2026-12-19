import { getToken } from "@/auth";
import { createServerClient } from "@game-guild/client";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest): Promise<Response> {
  const token = await getToken();
  if (!token) {
    return NextResponse.json({ error: "You must be signed in to upload media." }, { status: 401 });
  }

  const incoming = await request.formData();
  const files = incoming.getAll("file");
  const file = files[0];
  if (files.length !== 1 || !file || typeof file === "string") {
    return NextResponse.json({ error: "A media file is required." }, { status: 400 });
  }
  const formData = new FormData();
  formData.append("file", file);
  const apiBaseUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
  const client = createServerClient({
    baseUrl: apiBaseUrl,
    auth: { getAccessToken: () => Promise.resolve(token) },
  });
  const result = await client.requestRaw<unknown>({
    method: "POST",
    path: "/v1/assets/social-media",
    body: formData,
    signal: request.signal,
    cache: "no-store",
  });

  if (!result.ok) {
    const aborted =
      result.error.code === "TIMEOUT" ||
      (result.error.cause as { name?: string } | undefined)?.name === "AbortError";
    if (aborted) {
      return NextResponse.json(
        { error: "Upload cancelled." },
        { status: 499, headers: { "cache-control": "private, no-store" } },
      );
    }
    if (result.error.code === "NETWORK_ERROR") {
      return NextResponse.json(
        { error: "Media upload is temporarily unavailable." },
        { status: 502, headers: { "cache-control": "private, no-store" } },
      );
    }
    return NextResponse.json(
      result.error.metadata?.problem ?? { error: result.error.message },
      { status: result.error.status, headers: { "cache-control": "private, no-store" } },
    );
  }

  return NextResponse.json(result.data.data, {
    status: result.data.status,
    headers: { "cache-control": "private, no-store" },
  });
}
