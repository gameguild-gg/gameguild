import { auth, getToken } from '@/auth';
import { createServerClient, GeneratedApi } from '@game-guild/client';

/** The generated module of the community events API, bound to the signed-in member and tenant. */
export function getCommunityEventsModule() {
  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
  const client = createServerClient({
    baseUrl: apiUrl,
    auth: { getAccessToken: () => getToken() },
    tenant: { getTenantId: async () => (await auth().catch(() => null))?.tenantId ?? null },
  });
  return new GeneratedApi.SocialEventsModule(client);
}
