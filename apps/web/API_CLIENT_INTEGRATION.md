# API Client Integration Guide

## ✅ Integration Status: COMPLETE

The `@game-guild/client` package has been successfully integrated into the Next.js web application with full type safety and Next.js-specific utilities.

## Integration Test Results

**All 6 tests passing ✅**

```
✅ Main import: createClient available
✅ Next.js integration: createNextClient available  
✅ React integration: module loads
✅ Plugins: module loads
✅ Client creation: successful with request method
✅ TypeScript: types and methods are available
```

## Package Structure

### Main Entry (`@game-guild/client`)

```typescript
import { createClient } from '@game-guild/client';

const client = createClient({
  baseUrl: 'http://localhost:8080',
  headers: {
    'X-Tenant-Id': 'default',
  },
});
```

**Client API:**
- `client.request<T>(config: RequestConfig): Promise<Result<T, ApiError>>`
- `client.getBaseUrl(): string`

### Next.js Integration (`@game-guild/client/next`)

```typescript
import { createNextClient, createClientFromCookies } from '@game-guild/client/next';

// Server Components - uses cookies() for auth
const client = createClientFromCookies({
  baseUrl: process.env.API_URL,
});

// Custom Next.js client with providers
const client = createNextClient({
  baseUrl: process.env.API_URL,
  authTokenProvider: createNextAuthTokenProvider(),
  tenantProvider: createNextTenantProvider(),
});
```

**Available Functions:**
- `createNextClient(config)` - Main Next.js client factory
- `createClientFromCookies()` - Cookie-based auth helper  
- `createRouteClient()` - API route handler helper
- `createNextAuthTokenProvider()` - NextAuth integration
- `createNextTenantProvider()` - Tenant provider

### React Integration (`@game-guild/client/react`)

```typescript
import { useQuery } from '@game-guild/client/react';

// React Query hooks for data fetching
```

### Plugins (`@game-guild/client/plugins`)

```typescript
import { /* plugin utilities */ } from '@game-guild/client/plugins';

// Plugin system for extending client functionality
```

## Usage Examples

### Basic API Call

```typescript
import { createClient } from '@game-guild/client';

const client = createClient({
  baseUrl: 'http://localhost:8080',
  headers: {
    'X-Tenant-Id': 'default',
  },
});

// Generic request method
const result = await client.request<{ status: string }>({
  method: 'GET',
  path: '/health',
});

if (result.ok) {
  console.log('API Status:', result.value.status);
} else {
  console.error('API Error:', result.error.message);
}
```

### Next.js Server Component

```typescript
import { createClientFromCookies } from '@game-guild/client/next';

export default async function UserProfilePage() {
  const client = createClientFromCookies();
  
  const result = await client.request({
    method: 'GET',
    path: '/api/users/me',
  });
  
  if (!result.ok) {
    return <div>Error loading profile</div>;
  }
  
  return <div>Welcome, {result.value.name}</div>;
}
```

### Next.js Client Component

```typescript
'use client';

import { useState } from 'react';
import { createClient } from '@game-guild/client';

export default function ClientSideExample() {
  const [client] = useState(() =>
    createClient({
      baseUrl: process.env.NEXT_PUBLIC_API_URL!,
    })
  );
  
  const handleAction = async () => {
    const result = await client.request({
      method: 'POST',
      path: '/api/actions',
      body: { action: 'example' },
    });
    
    if (result.ok) {
      // Handle success
    }
  };
  
  return <button onClick={handleAction}>Perform Action</button>;
}
```

## Integration Verification

API client verification is covered by automated tests instead of routable demo
pages. Production builds should not expose localhost-only API test screens.

## Running Tests

### Integration Tests
```bash
cd apps/web
node test-integration.mjs
```

Expected output:
```
✅ All 6 tests passed!
🎉 API client is successfully integrated!
```

## Development Workflow

1. **Start the API** (port 5295)
   ```bash
   # Use VS Code task "start-api" or:
   dotnet run --project apps/api/Source/GameGuild.API/GameGuild.API.csproj
   ```

2. **Start the Web App** (port 3000)
   ```bash
   # Use VS Code task "start-web" or:
   cd apps/web
   pnpm dev
   ```

3. **Run Verification**
   ```bash
   cd apps/web
   node test-integration.mjs
   pnpm test src/lib/__tests__/api-client.integration.test.ts
   ```

## Type Safety

The package includes full TypeScript definitions:
- **Main types**: `dist/index.d.ts` (155.01 KB)
- **Next.js types**: `dist/integrations/next/index.d.ts`
- **React types**: `dist/integrations/react/index.d.ts`
- **Plugin types**: `dist/plugins/index.d.ts`

All types are automatically available when importing the package.

## Build Output

The package is built with **tsup** and generates:
- **ESM**: `dist/index.js` (161.24 KB) - Modern module format
- **CJS**: `dist/index.cjs` (167.02 KB) - Node.js compatibility
- **DTS**: `dist/index.d.ts` (155.01 KB) - TypeScript definitions
- **Source Maps**: Full debugging support

## Next Steps

1. ✅ Package integrated and tested
2. ✅ Test pages created and functional
3. ✅ Documentation complete
4. 🔄 Ready for production use in web app

## Troubleshooting

### API Connection Issues
- Ensure the API is running on http://localhost:8080
- Check that the database is running (`docker-compose up -d adminer`)
- Verify `X-Tenant-Id` header is set correctly

### Type Errors
- Run `pnpm build` in `packages/api-client` to regenerate types
- Restart TypeScript server in VS Code (Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server")

### Import Errors
- Verify `@game-guild/client` is in package.json dependencies
- Run `pnpm install` to ensure workspace dependencies are linked
- Check that the package is built (`packages/api-client/dist` exists)

## Summary

✅ **Integration Complete**
- All 6 integration tests passing
- Two functional test pages created
- Full TypeScript support
- Next.js-specific utilities available
- Production-ready for use in the web app

The API client is now ready to replace any existing API call implementations in the web app with type-safe, tested, and well-structured client code.

## Raw fetch policy (issue #1587)

Every request the web app makes — to the GameGuild API **and** to its own same-origin
`/api` routes — goes through `@game-guild/client`:

- server code (route handlers, server actions, RSC) uses `createServerClient`, either
  through the generated modules or the client's `request`/`requestRaw` pipeline;
- browser code uses `createClient` / `createBrowserApiClient()`, so the browser → BFF hop
  is a typed client call too (`src/lib/api/browser-client.ts`).

Streaming works through the same transport: `request({ responseType: 'stream' })` hands
back the unread body, so SSE passthrough routes and their consumers use the client, and
`redirect: 'follow'` is an explicit per-request opt-in for the media route that 30x-es to
a signed storage/CDN URL.

A hand-written `fetch()` survives only for calls that never target the GameGuild API or
its BFF routes:

- **third-party** — Google Drive REST, Cloudflare Turnstile, GitHub REST, telemetry
  collectors, and the block editor's own service client.
- **browser asset** — pyodide runtime and WASM module loads.

Current tree: 11 raw `fetch()` calls in 9 files, all in those two categories. Zero raw
calls to a GameGuild backend or `/api` BFF URL.

### Scope decision (2026-12-17, issue #1587)

Maintainer decision: third-party API integrations and browser asset/script loads are out
of scope for the generated client. `@game-guild/client` is the GameGuild API client and
deliberately refuses hosts outside its SSRF allowlist, so Drive/Turnstile/GitHub/telemetry
traffic and pyodide/WASM loads stay on the platform `fetch`. The ratchet enforces this
scope instead of merely tolerating it: every baseline note must start with
`third-party:` or `browser asset:`, so a GameGuild API or BFF call cannot be parked here
with an arbitrary justification.

`scripts/api-client-fetch.mjs` (run in PR Verify as "API client raw-fetch ratchet") keeps
it that way. It reads `scripts/api-client-fetch-baseline.json`, where every raw `fetch()`
file is listed with its call count and a note naming its category and why. The check
fails when:

- an unlisted file gains a `fetch()`;
- a listed file gains another one;
- a noted entry loses its note;
- a listed file no longer has any `fetch()` (stale entry — the list must shrink with the code).

```bash
node scripts/api-client-fetch.mjs --check    # what CI runs
node scripts/api-client-fetch.mjs --update   # record the current tree; fill in the new notes it lists
node scripts/api-client-fetch.mjs --table    # render the reviewed per-site inventory
```

Do not raise a count without a note. Migrating a site to the client means deleting its
call and re-running `--update` so the entry disappears.
