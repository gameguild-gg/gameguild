"use client";

import { createBrowserApiClient } from "@/lib/api/browser-client";
import type { FeedScope, SocialFeedPage } from "./contracts";

export class SocialFeedPaginationError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("The social feed page could not be loaded.");
    this.name = "SocialFeedPaginationError";
    this.status = status;
  }
}

export async function loadSocialFeedPage(input: {
  scope: FeedScope;
  cursor: string;
  tag?: string | null;
  signal: AbortSignal;
}): Promise<SocialFeedPage> {
  const params = new URLSearchParams({ scope: input.scope, cursor: input.cursor });
  if (input.tag) params.set("tag", input.tag);

  const result = await createBrowserApiClient().request<SocialFeedPage>({
    method: "GET",
    path: "/api/social/feed",
    params: Object.fromEntries(params),
    signal: input.signal,
  });
  if (!result.ok) throw new SocialFeedPaginationError(result.error.status);
  return result.data;
}
