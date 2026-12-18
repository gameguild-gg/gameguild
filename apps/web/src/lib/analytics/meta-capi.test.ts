import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import {
  buildMetaCapiPayload,
  createMetaCapiDispatcher,
  deriveTrustedClientIp,
  hashMetaEmail,
  hashMetaExternalId,
  hashMetaPhone,
  metaEventNameForMilestone,
  validateMetaBrowserIdentifier,
} from './meta-capi';

describe('Meta Conversions API (issue #1223)', () => {
  it('normalizes and SHA-256 hashes email, phone, and external_id without leaking raw values', () => {
    expect(hashMetaEmail('  Alice@Example.COM ')).toBe(
      createHash('sha256').update('alice@example.com').digest('hex'),
    );
    expect(hashMetaEmail('not-an-email')).toBeUndefined();

    expect(hashMetaPhone('+55 (11) 99999-1234')).toBe(
      createHash('sha256').update('5511999991234').digest('hex'),
    );
    expect(hashMetaPhone('123')).toBeUndefined();

    expect(hashMetaExternalId(' USR-42 ')).toBe(
      createHash('sha256').update('usr-42').digest('hex'),
    );
  });

  it('validates genuine Meta browser cookies and rejects malformed/fabricated values', () => {
    expect(validateMetaBrowserIdentifier('fb.1.1700000000.987654321')).toBe('fb.1.1700000000.987654321');
    expect(validateMetaBrowserIdentifier('fb.1.1700000000.IwAR_abc-123')).toBe('fb.1.1700000000.IwAR_abc-123');
    expect(validateMetaBrowserIdentifier('synthetic-id')).toBeUndefined();
    expect(validateMetaBrowserIdentifier(null)).toBeUndefined();
  });

  it('derives client IP only through an explicit trusted-proxy chain', () => {
    // Untrusted peer attempting to spoof x-forwarded-for is ignored.
    expect(
      deriveTrustedClientIp({
        peerIp: '198.51.100.25',
        xForwardedFor: '203.0.113.9',
        trustedProxies: ['10.0.0.1'],
      }),
    ).toBe('198.51.100.25');

    // Trusted reverse-proxy chain walks right-to-left past known proxies.
    expect(
      deriveTrustedClientIp({
        peerIp: '10.0.0.2',
        xForwardedFor: '192.0.2.5, 203.0.113.44, 10.0.0.1',
        trustedProxies: ['10.0.0.1', '10.0.0.2'],
      }),
    ).toBe('203.0.113.44');

    // Malformed hex word without valid IPv4/IPv6 syntax is rejected.
    expect(
      deriveTrustedClientIp({
        peerIp: 'deadbeef',
        xForwardedFor: '203.0.113.9',
        trustedProxies: ['10.0.0.1'],
      }),
    ).toBeUndefined();
  });

  it('builds a paired payload sharing deterministic event_id and event_name with Meta Pixel', () => {
    const { payload, matchQuality } = buildMetaCapiPayload(
      {
        milestone: 'purchase',
        status: 'completed',
        authoritativeId: 'ord_777',
        eventTimeUnixSeconds: 1764720000,
        eventSourceUrl: 'https://gameguild.gg/marketplace?token=secret&email=buyer@example.com&utm_source=meta',
        marketingConsentGranted: true,
        value: 49.9,
        currency: 'usd',
        user: {
          email: 'buyer@example.com',
          externalId: 'usr_9',
          fbp: 'fb.1.1700000000.123456',
          peerIp: '10.0.0.1',
          xForwardedFor: '203.0.113.10',
        },
      },
      { trustedProxies: ['10.0.0.1'], testEventCode: 'TEST1234' },
    );

    expect(payload.test_event_code).toBe('TEST1234');
    expect(payload.data[0].event_name).toBe(metaEventNameForMilestone('purchase'));
    expect(payload.data[0].event_id).toBe('conv:purchase:ord_777');
    expect(payload.data[0].event_source_url).toBe('https://gameguild.gg/marketplace?utm_source=meta');
    expect(payload.data[0].custom_data).toEqual({ value: 49.9, currency: 'USD' });
    expect(payload.data[0].user_data.em).toEqual([hashMetaEmail('buyer@example.com')]);
    expect(payload.data[0].user_data.client_ip_address).toBe('203.0.113.10');
    expect(JSON.stringify(payload)).not.toContain('buyer@example.com');
    expect(matchQuality).toEqual({
      hasHashedEmail: true,
      hasHashedPhone: false,
      hasExternalId: true,
      hasFbp: true,
      hasFbc: false,
      hasTrustedIp: true,
    });
  });

  it('enforces kill switch, server-side marketing consent, idempotency across retries, and bounded transient retries with backoff', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('rate limited', { status: 429, headers: { 'Retry-After': '2' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ events_received: 1 }), { status: 200 }));
    const sleepCalls: number[] = [];
    const sleepImpl = vi.fn(async (ms: number) => {
      sleepCalls.push(ms);
    });

    // Kill switch disabled → zero network calls.
    const disabled = createMetaCapiDispatcher({
      enabled: false,
      datasetId: '123456',
      accessToken: 'secret-token',
      fetchImpl: fetchMock,
      sleepImpl,
    });
    const disabledRes = await disabled.dispatch({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'ord_1',
      eventSourceUrl: 'https://gameguild.gg/marketplace',
      marketingConsentGranted: true,
      value: 10,
      currency: 'USD',
    });
    expect(disabledRes.outcome).toBe('disabled');
    expect(fetchMock).not.toHaveBeenCalled();

    const active = createMetaCapiDispatcher({
      enabled: true,
      datasetId: '123456',
      accessToken: 'secret-token',
      maxAttempts: 3,
      fetchImpl: fetchMock,
      sleepImpl,
    });

    // Denied consent → zero network calls.
    const deniedRes = await active.dispatch({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'ord_1',
      eventSourceUrl: 'https://gameguild.gg/marketplace',
      marketingConsentGranted: false,
      value: 10,
      currency: 'USD',
    });
    expect(deniedRes.outcome).toBe('consent_denied');
    expect(fetchMock).not.toHaveBeenCalled();

    // Non-completed status → zero network calls.
    const pendingRes = await active.dispatch({
      milestone: 'purchase',
      status: 'pending',
      authoritativeId: 'ord_1',
      eventSourceUrl: 'https://gameguild.gg/marketplace',
      marketingConsentGranted: true,
      value: 10,
      currency: 'USD',
    });
    expect(pendingRes.outcome).toBe('non_completed');

    // First confirmed attempt retries once after 429 and succeeds on attempt 2.
    const delivered = await active.dispatch({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'ord_1',
      eventSourceUrl: 'https://gameguild.gg/marketplace',
      marketingConsentGranted: true,
      value: 10,
      currency: 'USD',
    });
    expect(delivered.outcome).toBe('delivered');
    expect(delivered.attempts).toBe(2);
    expect(delivered.httpStatus).toBe(200);
    expect(sleepCalls).toEqual([2000]);
    expect(JSON.stringify(delivered)).not.toContain('secret-token');

    // Retried webhook with the same order is deduplicated without hitting Meta again.
    const deduped = await active.dispatch({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'ord_1',
      eventSourceUrl: 'https://gameguild.gg/marketplace',
      marketingConsentGranted: true,
      value: 10,
      currency: 'USD',
    });
    expect(deduped.outcome).toBe('deduplicated');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
