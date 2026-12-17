import { createClient } from '@game-guild/client';
import type { TestingLocation } from './testing-types';

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? '';
}

export async function getTestingLocations(skip = 0, take = 50): Promise<TestingLocation[]> {
  try {
    const client = createClient({ baseUrl: getApiBaseUrl() });
    const result = await client.request<TestingLocation[]>({
      method: 'GET',
      path: '/v1/testing/locations',
      params: { skip, take },
      credentials: 'include',
      cache: 'no-store',
    });

    return result.ok && Array.isArray(result.data) ? result.data : [];
  } catch {
    return [];
  }
}

/**
 * Active testing locations for server components (issue #106 phase 1): pages
 * fetch this on the server and hand the list to client widgets as a prop, so
 * the browser never calls the locations endpoint from a mount effect.
 */
export async function getActiveTestingLocations(skip = 0, take = 50): Promise<TestingLocation[]> {
  const locations = await getTestingLocations(skip, take);
  return locations.filter((location: TestingLocation) => location.status === 1);
}
