import {
  AssetError,
  classifyAssetKind,
  createAssetUri,
  type AssetPage,
  type AssetQuery,
  type AssetRecord,
  type AssetScope,
} from "@game-guild/assets";
import type {
  AssetDownload,
  AssetProviderContext,
  AssetUploadInput,
  RemoteAssetProvider,
} from "@game-guild/assets/providers";
import { createBrowserApiClient } from "@/lib/api/browser-client";

interface ApiAssetContent {
  contentHash: string;
  mimeType: string;
  sizeBytes: number;
  virusScanStatus?: string;
  moderationStatus?: string;
}

interface ApiAsset {
  id: string;
  displayName?: string | null;
  parentResourceType?: string | null;
  parentResourceId?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  content?: ApiAssetContent | null;
}

function requiredScope(context: AssetProviderContext): AssetScope {
  if (!context.scope?.type || !context.scope.id) {
    throw new AssetError("invalid", "A learning content scope is required for remote assets");
  }
  return context.scope;
}

function apiError(status: number, fallback: string): AssetError {
  if (status === 401 || status === 403) return new AssetError("invalid", fallback);
  if (status === 404) return new AssetError("missing", fallback);
  return new AssetError("storage-unavailable", fallback);
}

function toRecord(asset: ApiAsset): AssetRecord {
  if (!asset.content) throw new AssetError("corrupt", "Asset metadata has no content details");
  const blocked = asset.content.virusScanStatus === "Infected" ||
    asset.content.moderationStatus === "Blocked";
  const scope = asset.parentResourceType && asset.parentResourceId
    ? { type: asset.parentResourceType, id: asset.parentResourceId }
    : undefined;
  return {
    id: asset.id,
    uri: createAssetUri(asset.id),
    name: asset.displayName?.trim() || asset.id,
    kind: classifyAssetKind(asset.content.mimeType, asset.displayName ?? ""),
    mimeType: asset.content.mimeType,
    size: asset.content.sizeBytes,
    contentHash: `sha256:${asset.content.contentHash.toLowerCase()}`,
    location: { type: "provider", providerKey: "gameguild", providerAssetId: asset.id },
    availability: blocked ? "unavailable" : "remote",
    createdAt: asset.createdAt,
    updatedAt: asset.updatedAt ?? asset.createdAt,
    source: { type: "remote", value: "gameguild" },
    ...(scope ? { scope } : {}),
  };
}

type AssetRequestResult = Awaited<
  ReturnType<ReturnType<typeof createBrowserApiClient>["requestRaw"]>
>;

function readAsset(result: AssetRequestResult): AssetRecord {
  if (!result.ok) throw apiError(result.error.status, "The asset request failed");
  return toRecord(result.data.data as ApiAsset);
}

export class GameGuildRemoteAssetProvider implements RemoteAssetProvider {
  readonly key = "gameguild";
  readonly capabilities = {
    upload: true,
    lookup: true,
    list: true,
    download: true,
    resolveUrl: true,
    delete: true,
  } as const;

  async upload(
    files: readonly AssetUploadInput[],
    context: AssetProviderContext,
  ): Promise<AssetRecord[]> {
    const scope = requiredScope(context);
    const records: AssetRecord[] = [];
    for (const file of files) {
      const existing = await createBrowserApiClient().requestRaw<unknown>({
        method: "GET",
        path: `/api/assets/${encodeURIComponent(file.id)}`,
        params: { includeContent: true },
        cache: "no-store",
        signal: context.signal,
      });
      if (existing.ok) {
        const record = readAsset(existing);
        if (record.scope?.type !== scope.type || record.scope.id !== scope.id) {
          throw new AssetError("invalid", "The asset identifier belongs to another scope");
        }
        records.push(record);
        continue;
      }
      if (existing.error.status !== 404) throw apiError(existing.error.status, "The asset lookup failed");

      const body = new FormData();
      body.set("file", file.blob, file.name);
      const uploaded = await createBrowserApiClient().requestRaw<{ assetReferenceId?: string }>({
        method: "POST",
        path: "/api/assets",
        params: {
          referenceId: file.id,
          displayName: file.name,
          accessPolicy: "Private",
          parentResourceType: scope.type,
          parentResourceId: scope.id,
        },
        body,
        cache: "no-store",
        signal: context.signal,
      });
      if (!uploaded.ok) throw apiError(uploaded.error.status, "The asset upload failed");
      if (uploaded.data.data?.assetReferenceId !== file.id) {
        throw new AssetError("corrupt", "The asset service changed the portable identifier");
      }
      records.push(
        readAsset(
          await createBrowserApiClient().requestRaw<unknown>({
            method: "GET",
            path: `/api/assets/${encodeURIComponent(file.id)}`,
            params: { includeContent: true },
            cache: "no-store",
            signal: context.signal,
          }),
        ),
      );
    }
    return records;
  }

  async get(uri: AssetRecord["uri"], context: AssetProviderContext): Promise<AssetRecord | null> {
    const id = uri.slice("asset://".length);
    const result = await createBrowserApiClient().requestRaw<unknown>({
      method: "GET",
      path: `/api/assets/${encodeURIComponent(id)}`,
      params: { includeContent: true },
      cache: "no-store",
      signal: context.signal,
    });
    if (!result.ok && result.error.status === 404) return null;
    return readAsset(result);
  }

  async list(query: AssetQuery, context: AssetProviderContext): Promise<AssetPage> {
    const scope = query.scope ?? requiredScope(context);
    const result = await createBrowserApiClient().request<{ items: ApiAsset[] }>({
      method: "GET",
      path: "/api/assets",
      params: {
        resourceType: scope.type,
        resourceId: scope.id,
        ...(query.search ? { search: query.search } : {}),
        ...(query.limit ? { limit: query.limit } : {}),
      },
      cache: "no-store",
      signal: context.signal,
    });
    if (!result.ok) throw apiError(result.error.status, "The asset library request failed");
    return { items: result.data.items.map(toRecord) };
  }

  async download(record: AssetRecord, context: AssetProviderContext): Promise<AssetDownload> {
    const result = await createBrowserApiClient().request<Blob>({
      method: "GET",
      path: this.contentUrl(record.id),
      responseType: "blob",
      cache: "no-store",
      signal: context.signal,
    });
    if (!result.ok) throw apiError(result.error.status, "The asset download failed");
    return { blob: result.data, record };
  }

  async resolveUrl(record: AssetRecord): Promise<{ url: string; release: () => void }> {
    const base = typeof window === "undefined" ? "http://localhost" : window.location.origin;
    return { url: new URL(this.contentUrl(record.id), base).toString(), release: () => undefined };
  }

  async delete(record: AssetRecord, context: AssetProviderContext): Promise<void> {
    const result = await createBrowserApiClient().request<unknown>({
      method: "DELETE",
      path: `/api/assets/${encodeURIComponent(record.id)}`,
      cache: "no-store",
      signal: context.signal,
    });
    if (!result.ok && result.error.status !== 404) throw apiError(result.error.status, "The asset delete failed");
  }

  async rename(id: string, displayName: string, context: AssetProviderContext): Promise<AssetRecord> {
    const result = await createBrowserApiClient().requestRaw<unknown>({
      method: "PATCH",
      path: `/api/assets/${encodeURIComponent(id)}`,
      body: { displayName },
      cache: "no-store",
      signal: context.signal,
    });
    if (!result.ok) throw apiError(result.error.status, "The asset rename failed");
    return readAsset(result);
  }

  private contentUrl(id: string): string {
    return `/api/assets/${encodeURIComponent(id)}/content`;
  }
}
