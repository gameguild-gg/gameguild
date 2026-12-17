import { getRequestAuthContext } from "@/auth";
import { buildPricingWindow, buildPricingWindowQuery, normalizePricingWindowDays } from "@/lib/billing/pricing-insights";
import { createServerClient } from "@game-guild/client";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Ledger feed page cap for the daily-volume series; the API itself caps take at 100. */
const FEED_TAKE = 100;

function apiBaseUrl(): string {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");
}

/**
 * Browser-facing pricing-insights dashboard proxy (issue #400). The caller's session
 * token authorizes both upstream reads server-side; the billing API keeps enforcing
 * the SystemAdmin policy on the pricing-discounts-ledger controller. Returns the
 * discount-effectiveness aggregate plus one page of the ledger feed (for the daily
 * volume series) in a single payload so the console renders from one authenticated
 * fetch.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { token } = (await getRequestAuthContext()) as { token: string | null };
  if (!token) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const days = normalizePricingWindowDays(
    Number(new URL(request.url).searchParams.get("days") ?? Number.NaN),
  );
  const query = buildPricingWindowQuery(days);
  const client = createServerClient({
    baseUrl: apiBaseUrl(),
    auth: { getAccessToken: () => Promise.resolve(token) },
  });

  const [effectivenessResult, ledgerResult] = await Promise.all([
    client.request<unknown>({
      method: "GET",
      path: `/api/v1/billing/pricing-discounts-ledger/analytics/effectiveness?${query}`,
      cache: "no-store",
      signal: request.signal,
    }),
    client.request<unknown>({
      method: "GET",
      path: `/api/v1/billing/pricing-discounts-ledger?${query}&skip=0&take=${FEED_TAKE}`,
      cache: "no-store",
      signal: request.signal,
    }),
  ]);

  if (!effectivenessResult.ok) {
    return NextResponse.json(
      effectivenessResult.error.metadata?.problem ?? { error: effectivenessResult.error.message },
      { status: effectivenessResult.error.status, headers: { "cache-control": "no-store" } },
    );
  }

  const effectivenessPayload: unknown = effectivenessResult.data;
  const ledgerPayload: unknown = ledgerResult.ok ? ledgerResult.data : null;
  const window = buildPricingWindow(days);

  return NextResponse.json(
    {
      days,
      fromUtc: window.fromUtc,
      toUtc: window.toUtc,
      effectiveness: effectivenessPayload ?? {},
      ledger: ledgerPayload,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
