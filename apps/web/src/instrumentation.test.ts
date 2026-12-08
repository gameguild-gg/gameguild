// @vitest-environment node
import { inspect } from 'node:util';
import type { Instrumentation } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { onRequestError } from './instrumentation';

const secret = 'synthetic-request-error-private-marker';
const request: Parameters<Instrumentation.onRequestError>[1] = {
  method: 'POST',
  path: `/learn/courses/${secret}?token=${secret}`,
  headers: {
    cookie: `session=${secret}`,
    authorization: `Bearer ${secret}`,
    'x-api-key': secret,
    'x-forwarded-for': secret,
    'x-arbitrary-private-field': [secret],
  },
};
const context: Parameters<Instrumentation.onRequestError>[2] = {
  routerKind: 'App Router',
  routePath: '/[locale]/learn/courses/[slug]/activities/[activityId]',
  routeType: 'action',
  renderSource: 'react-server-components',
  revalidateReason: undefined,
};

function privateError() {
  const error = new TypeError(`Could not read ${secret}`, { cause: { response: secret } });
  error.stack = `TypeError: ${secret}\n at /private/${secret}:1:2`;
  return Object.assign(error, { digest: secret, arbitrary: secret });
}

function consoleBody(): string {
  expect(console.error).toHaveBeenCalledTimes(1);
  const [label, body] = vi.mocked(console.error).mock.calls[0] ?? [];
  expect(label).toBe('Request Error:');
  if (typeof body !== 'string') throw new TypeError('Request errors must be serialized safe reports.');
  return body;
}

function expectSafeReport(body: string) {
  const report: unknown = JSON.parse(body);
  expect(report).toStrictEqual({
    source: 'next.request',
    timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
    error: { kind: 'TypeError', fingerprint: expect.stringMatching(/^sha256:[a-f0-9]{64}$/) },
    request: { method: 'POST' },
    context: {
      routerKind: 'App Router', routePath: context.routePath, routeType: 'action',
      renderSource: 'react-server-components',
    },
  });
  expect(body).not.toContain(secret);
  return report;
}

describe('Next request-error privacy', () => {
  beforeEach(() => {
    vi.stubEnv('TELEMETRY_ENDPOINT', '');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('does not disclose the incoming request or free-form errors in the local console', async () => {
    await onRequestError(privateError(), request, Object.assign({ ...context }, { arbitrary: secret }));

    expect(console.error).toHaveBeenCalledTimes(1);
    expect(inspect(vi.mocked(console.error).mock.calls, { depth: 12 })).not.toContain(secret);
    expectSafeReport(consoleBody());
  });

  it('does not send the incoming request or free-form errors to external telemetry', async () => {
    vi.stubEnv('TELEMETRY_ENDPOINT', 'https://telemetry.example.test/errors');
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', send);

    await onRequestError(privateError(), request, Object.assign({ ...context }, { arbitrary: secret }));

    expect(send).toHaveBeenCalledTimes(1);
    expect(inspect(send.mock.calls, { depth: 12 })).not.toContain(secret);
    const [endpoint, init] = send.mock.calls[0] ?? [];
    expect(endpoint).toBe('https://telemetry.example.test/errors');
    expect(init?.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(init?.method).toBe('POST');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(timeout).toHaveBeenCalledWith(5000);
    if (typeof init?.body !== 'string') throw new TypeError('Telemetry requires the serialized safe report.');
    expectSafeReport(init.body);
    expect(console.error).not.toHaveBeenCalled();
  });

  it.each(['network', 'abort', 'http-401', 'http-500'])(
    'uses the identical safe report when telemetry fails: %s', async (failure) => {
      vi.stubEnv('TELEMETRY_ENDPOINT', 'https://telemetry.example.test/errors');
      const send = vi.fn<typeof fetch>();
      if (failure === 'network') send.mockRejectedValue(new Error(secret));
      else if (failure === 'abort') send.mockRejectedValue(new DOMException(secret, 'TimeoutError'));
      else send.mockResolvedValue(new Response(secret, { status: failure === 'http-401' ? 401 : 500 }));
      vi.stubGlobal('fetch', send);

      await onRequestError(privateError(), request, context);

      expect(send).toHaveBeenCalledTimes(1);
      const body = consoleBody();
      expectSafeReport(body);
      expect(body).toBe(send.mock.calls[0]?.[1]?.body);
      expect(inspect(vi.mocked(console.error).mock.calls, { depth: 12 })).not.toContain(secret);
    },
  );

  it('awaits telemetry delivery rather than returning a detached promise', async () => {
    vi.stubEnv('TELEMETRY_ENDPOINT', 'https://telemetry.example.test/errors');
    let complete: ((response: Response) => void) | undefined;
    const send = vi.fn<typeof fetch>().mockImplementation(() => new Promise(resolve => { complete = resolve; }));
    vi.stubGlobal('fetch', send);
    let settled = false;
    const pending = Promise.resolve(onRequestError(privateError(), request, context)).then(() => { settled = true; });
    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect(settled).toBe(false);
    if (!complete) throw new Error('The telemetry delivery was not started.');
    complete(new Response(null, { status: 204 }));
    await pending;
    expect(settled).toBe(true);
    expect(console.error).not.toHaveBeenCalled();
  });

  it('does not even read request URL or headers when building the report', async () => {
    const guarded = Object.defineProperties({ ...request }, {
      headers: { get() { throw new Error(secret); } },
      path: { get() { throw new Error(secret); } },
    });
    await onRequestError(privateError(), guarded, context);
    expectSafeReport(consoleBody());
  });

  it('keeps repeatable distinct fingerprints without emitting raw messages, stacks or digests', async () => {
    vi.spyOn(Date.prototype, 'toISOString').mockReturnValue('2026-12-08T00:00:00.000Z');
    const first = privateError();
    await onRequestError(first, request, context);
    const initial = consoleBody();
    vi.mocked(console.error).mockClear();
    await onRequestError(first, { ...request, path: '/another/private/path' }, context);
    expect(expectSafeReport(consoleBody())).toEqual(expectSafeReport(initial));
    vi.mocked(console.error).mockClear();
    await onRequestError(new TypeError('Different synthetic failure'), request, context);
    const different = consoleBody();
    expectSafeReport(different);
    expect(different).not.toBe(initial);
  });

  it.each([secret, 0, false, null, { message: secret, cause: secret }])(
    'retains a safe event for non-Error thrown values: %j', async error => {
      await onRequestError(error, request, context);
      const report: unknown = JSON.parse(consoleBody());
      expect(report).toMatchObject({ error: { kind: 'NonError', fingerprint: expect.stringMatching(/^sha256:/) } });
      expect(consoleBody()).not.toContain(secret);
    },
  );

  it('fails closed when an Error has hostile diagnostic getters', async () => {
    const error = Object.defineProperty(new Error(), 'message', { get() { throw new Error(secret); } });
    await onRequestError(error, request, context);
    const body = consoleBody();
    const report: unknown = JSON.parse(body);
    expect(report).toMatchObject({ error: { kind: 'UnknownError' } });
    expect(body).not.toContain(secret);
  });

  it('still records the event safely when fingerprinting is unavailable', async () => {
    vi.spyOn(crypto.subtle, 'digest').mockRejectedValue(new Error(secret));
    await onRequestError(privateError(), request, context);
    const body = consoleBody();
    const report: unknown = JSON.parse(body);
    expect(report).toMatchObject({ error: { kind: 'TypeError', fingerprint: null } });
    expect(body).not.toContain(secret);
  });

  it('does not emit custom error names or unknown framework metadata', async () => {
    const error = Object.assign(privateError(), { name: secret });
    const unexpected = Object.assign({ ...context }, {
      routerKind: secret, routeType: secret, renderSource: secret, revalidateReason: secret,
      routePath: `https://private.example.test/${secret}?token=${secret}`,
    });
    await onRequestError(error, { ...request, method: secret }, unexpected);
    const body = consoleBody();
    const report: unknown = JSON.parse(body);
    expect(report).toMatchObject({ error: { kind: 'Error' }, request: { method: 'OTHER' },
      context: { routerKind: 'unknown', routeType: 'unknown', routePath: '[unavailable]' } });
    expect(body).not.toContain(secret);
  });

  it.each([`/private?token=${secret}`, `/private#${secret}`, `/private\n${secret}`, `/${secret.repeat(32)}`])(
    'rejects invalid or unbounded framework route templates', async routePath => {
      await onRequestError(privateError(), request, { ...context, routePath });
      const body = consoleBody();
      const report: unknown = JSON.parse(body);
      expect(report).toMatchObject({ context: { routePath: '[unavailable]' } });
      expect(body).not.toContain(secret);
    },
  );

  it('bounds diagnostic material before hashing rather than serializing arbitrary error objects', async () => {
    const hash = vi.spyOn(crypto.subtle, 'digest');
    const long = '\u{1f600}'.repeat(6000);
    const error = Object.assign(new Error(long), { stack: long, digest: long });
    Object.assign(error, { cause: error, toJSON() { throw new Error(secret); } });
    await onRequestError(error, request, context);
    const material = hash.mock.calls[0]?.[1];
    expect(material).toBeDefined();
    expect(material?.byteLength).toBeLessThan(64 * 1024);
    const body = consoleBody();
    expect(body.length).toBeLessThan(2048);
    expect(body).not.toContain(long);
    expect(body).not.toContain(secret);
  });
});
