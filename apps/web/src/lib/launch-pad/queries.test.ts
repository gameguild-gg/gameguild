import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getToken: vi.fn(),
  auth: vi.fn(),
}));

vi.mock('@/auth', () => ({
  getToken: mocks.getToken,
  auth: mocks.auth,
}));

import { getLaunchProjectOptions, getPlanReadiness, normalizeLaunchStatus, type LaunchPlan } from './queries';

describe('launch pad queries', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    mocks.getToken.mockResolvedValue('launch-token');
    mocks.auth.mockResolvedValue({ tenantId: 'tenant-1' });
  });

  it('normalizes numeric launch statuses from the API', () => {
    expect(normalizeLaunchStatus(0)).toBe('Draft');
    expect(normalizeLaunchStatus(2)).toBe('Ready');
    expect(normalizeLaunchStatus(99)).toBe('Preparing');
    expect(normalizeLaunchStatus('Launched')).toBe('Launched');
  });

  it('calculates readiness from persisted checklist items when no aggregate is provided', () => {
    const plan: LaunchPlan = {
      id: 'launch-plan-1',
      projectId: 'project-1',
      name: 'Creator launch',
      status: 'Preparing',
      checklistItems: [
        { id: 'item-1', title: 'Storefront approved', category: 'Storefront', isRequired: true, isComplete: true },
        { id: 'item-2', title: 'Release package tested', category: 'Quality', isRequired: true, isComplete: false },
      ],
    };

    expect(getPlanReadiness(plan)).toBe(50);
  });

  it('maps project options from the Projects API without fallback fixtures', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            id: 'project-1',
            title: 'Arena Tactics',
            slug: 'arena-tactics',
            status: 'Published',
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(getLaunchProjectOptions()).resolves.toEqual([
      {
        id: 'project-1',
        title: 'Arena Tactics',
        slug: 'arena-tactics',
        status: 'Published',
      },
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit & { next?: { revalidate?: number } }];
    expect(String(url)).toBe(
      'http://localhost:8080/v1/projects?take=50&sortBy=UpdatedAt&sortDirection=DESC',
    );
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer launch-token');
    expect(headers.get('x-tenant-id')).toBe('tenant-1');
    expect(init.next).toEqual({ revalidate: 60 });
  });
});
