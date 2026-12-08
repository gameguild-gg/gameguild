export type RequestErrorKind =
  | 'Error'
  | 'TypeError'
  | 'RangeError'
  | 'ReferenceError'
  | 'SyntaxError'
  | 'URIError'
  | 'EvalError'
  | 'AggregateError'
  | 'NonError'
  | 'UnknownError';

export interface RequestErrorReport {
  readonly source: 'next.request';
  readonly timestamp: string;
  readonly error: {
    readonly kind: RequestErrorKind;
    readonly fingerprint: string | null;
  };
  readonly request: {
    readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS' | 'OTHER';
  };
  readonly context: {
    readonly routerKind: 'App Router' | 'Pages Router' | 'unknown';
    readonly routePath: string;
    readonly routeType: 'render' | 'route' | 'action' | 'proxy' | 'unknown';
    readonly renderSource?: 'react-server-components' | 'react-server-components-payload' | 'server-rendering';
    readonly revalidateReason?: 'on-demand' | 'stale';
  };
}

const errorKinds = ['Error', 'TypeError', 'RangeError', 'ReferenceError', 'SyntaxError',
  'URIError', 'EvalError', 'AggregateError'] as const;

function known<const T extends string>(value: unknown, choices: readonly T[]): T | undefined {
  return choices.find(choice => choice === value);
}

function diagnosticString(value: unknown): string | undefined {
  return typeof value === 'string' ? value.slice(0, 4096)
    : typeof value === 'number' && Number.isFinite(value) ? String(value) : undefined;
}

function errorDiagnostic(error: unknown): { kind: RequestErrorKind; message?: string; stack?: string; digest?: string } {
  try {
    if (error instanceof Error) return {
      kind: known(error.name, errorKinds) ?? 'Error', message: diagnosticString(error.message),
      stack: diagnosticString(error.stack), digest: diagnosticString(Reflect.get(error, 'digest')),
    };
    return { kind: 'NonError', message: diagnosticString(error) ?? typeof error };
  } catch {
    return { kind: 'UnknownError' };
  }
}

async function fingerprint(diagnostic: ReturnType<typeof errorDiagnostic>): Promise<string | null> {
  try {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(diagnostic)));
    return `sha256:${Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')}`;
  } catch {
    return null;
  }
}

function staticRoute(path: string): string {
  return path.startsWith('/') && path.length <= 512 && !/[?#\u0000-\u0020]/u.test(path)
    ? path : '[unavailable]';
}

export async function createRequestErrorReport(
  error: unknown,
  request: Parameters<Instrumentation.onRequestError>[1],
  context: Parameters<Instrumentation.onRequestError>[2],
): Promise<RequestErrorReport> {
  const diagnostic = errorDiagnostic(error);
  const renderSource = known(context.renderSource,
    ['react-server-components', 'react-server-components-payload', 'server-rendering']);
  const revalidateReason = known(context.revalidateReason, ['on-demand', 'stale']);
  return {
    source: 'next.request', timestamp: new Date().toISOString(),
    error: { kind: diagnostic.kind, fingerprint: await fingerprint(diagnostic) },
    request: { method: known(request.method, ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']) ?? 'OTHER' },
    context: {
      routerKind: known(context.routerKind, ['App Router', 'Pages Router']) ?? 'unknown',
      // Next supplies the route-file template; the incoming URL is never read.
      routePath: staticRoute(context.routePath),
      routeType: known(context.routeType, ['render', 'route', 'action', 'proxy']) ?? 'unknown',
      ...(renderSource ? { renderSource } : {}), ...(revalidateReason ? { revalidateReason } : {}),
    },
  };
}
import type { Instrumentation } from 'next';
