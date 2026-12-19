/**
 * Fetch Transport
 *
 * HTTP transport implementation using the Fetch API.
 */

import { ok, err } from '../result/helpers';
import { createApiError, createNetworkError } from '../errors/transform';
import { assertSafeServiceUrl } from '../security/safe-remote-url';
import type { Result } from '../result/types';
import type { ApiError } from '../errors/types';
import type { ApiResponse, RequestConfig, Transport, TransportConfig, Interceptor } from './types';

/**
 * Generate a unique request ID (UUID v4 format)
 */
function generateRequestId(): string {
  // Use crypto.randomUUID if available, otherwise fallback
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older environments
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Create a fetch-based transport
 */
export function createFetchTransport(config: TransportConfig): Transport {
  const shouldGenerateRequestId = config.generateRequestId !== false;
  const idGenerator = config.requestIdGenerator ?? generateRequestId;

  return {
    async request<T>(requestConfig: RequestConfig): Promise<Result<ApiResponse<T>, ApiError>> {
      let processedConfig = requestConfig;

      // Add request ID if not present and generation is enabled
      if (shouldGenerateRequestId && !processedConfig.requestId) {
        processedConfig = {
          ...processedConfig,
          requestId: idGenerator(),
        };
      }

      // Store request ID in a way that plugins can access
      (processedConfig as RequestConfig & { _requestId?: string })._requestId = processedConfig.requestId;

      // Apply request interceptors
      for (const interceptor of config.interceptors || []) {
        if (interceptor.onRequest) {
          processedConfig = await interceptor.onRequest(processedConfig);
        }
      }

      try {
        const response = await executeRequest<T>(config, processedConfig);

        if (response.ok) {
          // Apply response interceptors
          let processedResponse = response.data;
          for (const interceptor of config.interceptors || []) {
            if (interceptor.onResponse) {
              processedResponse = await interceptor.onResponse(processedResponse);
            }
          }
          return ok(processedResponse);
        } else {
          // Apply error interceptors
          let errorResult: Result<never, ApiError> = err(response.error);
          for (const interceptor of config.interceptors || []) {
            /* v8 ignore start */
            if (interceptor.onError && !errorResult.ok) {
              /* v8 ignore stop */
              errorResult = await interceptor.onError(errorResult.error);
            }
          }
          return errorResult;
        }
      } catch (error) {
        const apiError = createNetworkError(error);

        // Apply error interceptors
        let errorResult: Result<never, ApiError> = err(apiError);
        for (const interceptor of config.interceptors || []) {
          /* v8 ignore start */
          if (interceptor.onError && !errorResult.ok) {
            /* v8 ignore stop */
            errorResult = await interceptor.onError(errorResult.error);
          }
        }
        return errorResult;
      }
    },
  };
}

/**
 * Execute the HTTP request
 */
async function executeRequest<T>(transportConfig: TransportConfig, requestConfig: RequestConfig): Promise<Result<ApiResponse<T>, ApiError>> {
  // Build URL
  const url = buildUrl(transportConfig.baseUrl, requestConfig.path, requestConfig.params);

  const multipartBody = typeof FormData !== 'undefined' && requestConfig.body instanceof FormData ? requestConfig.body : null;
  const isMultipartBody = multipartBody !== null;

  // Build headers
  const headers = new Headers({
    Accept: 'application/json',
    ...transportConfig.headers,
    ...requestConfig.headers,
  });
  if (!isMultipartBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  } else if (isMultipartBody) {
    // Fetch must generate the multipart boundary itself. A caller-provided
    // content type would omit that boundary and make the payload unreadable.
    headers.delete('Content-Type');
  }

  // Add request ID header for distributed tracing
  if (requestConfig.requestId) {
    headers.set('X-Request-Id', requestConfig.requestId);
  }

  // Build request options
  const options: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
    method: requestConfig.method,
    // Origin validation applies to this request; redirects stay refused unless
    // the caller opts in for endpoints that hand off to a signed CDN URL.
    redirect: requestConfig.redirect ?? 'error',
    cache: requestConfig.cache ?? transportConfig.cache,
    headers,
    signal: requestConfig.signal,
    ...(requestConfig.credentials ? { credentials: requestConfig.credentials } : {}),
  };

  // Next.js cache directives travel outside RequestInit.
  if (requestConfig.next) {
    options.next = requestConfig.next;
  }

  // Add body for non-GET requests
  if (requestConfig.body !== undefined && requestConfig.method !== 'GET' && requestConfig.method !== 'HEAD') {
    options.body = multipartBody ? multipartBody : JSON.stringify(requestConfig.body);
  }

  // Add timeout
  const timeout = requestConfig.timeout || transportConfig.timeout;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let deadline: Promise<never> | undefined;

  // Deadline wiring: an explicit caller signal aborts on its own; a timeout
  // only applies when none was supplied. This is a no-op when neither exists.
  if (timeout && !requestConfig.signal) {
    const abortController = new AbortController();
    options.signal = abortController.signal;
    deadline = new Promise<never>((_resolve, reject) => {
      timeoutId = setTimeout(() => {
        const reason = new DOMException('Request timed out', 'AbortError');
        // Settle independently: adapters and body readers may ignore cancellation.
        reject(reason);
        abortController.abort(reason);
      }, timeout);
    });
  }

  async function requestAndReadBody(): Promise<Result<ApiResponse<T>, ApiError>> {
    const response = await fetch(assertSafeServiceUrl(url, transportConfig.baseUrl), options);

    // Check for HTTP errors
    if (!response.ok) {
      const error = await createApiError(response);
      // Error-body parsing tolerates invalid JSON, but must not swallow cancellation.
      options.signal?.throwIfAborted();
      // Copy metrics key if present
      const metricsKey = (requestConfig as RequestConfig & { _metricsKey?: string })._metricsKey;
      if (metricsKey) {
        (error as ApiError & { _metricsKey?: string })._metricsKey = metricsKey;
      }
      return err(error);
    }

    // Parse response
    let data: T;

    if (response.status === 204 || response.headers.get('Content-Length') === '0') {
      // No content
      data = undefined as T;
    } else if (requestConfig.responseType === 'blob') {
      data = (await response.blob()) as T;
    } else if (requestConfig.responseType === 'stream') {
      // Unbuffered passthrough for SSE / Range media: the caller owns the stream.
      data = (response.body ?? null) as T;
    } else if (requestConfig.responseType === 'text') {
      // Raw body passthrough: callers that verify a server-side digest need the
      // exact bytes, not a round-tripped JSON re-serialization.
      data = (await response.text()) as T;
    } else {
      const contentType = response.headers.get('Content-Type');
      if (contentType?.includes('application/json')) {
        try {
          data = await response.json();
        } catch (cause) {
          options.signal?.throwIfAborted();
          if (cause instanceof Error && cause.name === 'AbortError') throw cause;
          // Invalid JSON response - return error instead of throwing
          const text = await response.text().catch(() => '');
          const truncated = text.length > 100 ? `${text.slice(0, 100)}...` : text;
          const error: ApiError = {
            name: 'ApiError',
            code: 'PARSE_ERROR',
            message: `Failed to parse JSON response: ${truncated}`,
            // A declared-JSON body that will not parse is a broken upstream
            // response: surface it as a gateway failure, never as its HTTP 2xx.
            status: 502,
            ...(text ? { metadata: { problem: text } } : {}),
          };
          // Copy metrics key if present
          const metricsKey = (requestConfig as RequestConfig & { _metricsKey?: string })._metricsKey;
          if (metricsKey) {
            (error as ApiError & { _metricsKey?: string })._metricsKey = metricsKey;
          }
          return err(error);
        }
      } else {
        // Non-JSON response
        const contentDisposition = response.headers.get('Content-Disposition');
        const mediaType = contentType?.split(';')[0].trim().toLowerCase();
        const binary = mediaType === 'application/zip' || mediaType === 'application/octet-stream';
        if (binary || contentDisposition?.toLowerCase().includes('attachment')) {
          data = (await response.blob()) as T;
        } else {
          const text = await response.text();
          // Bodies whose type was lost in transit (proxies, `new Response("...")`
          // defaults to text/plain) are JSON in practice; sniff those only.
          const sniffable = !contentType || mediaType === 'text/plain';
          data = (sniffable && /^[\s]*[[{]/.test(text) ? safeJson(text) : text) as T;
        }
      }
    }

    options.signal?.throwIfAborted();
    const apiResponse: ApiResponse<T> = {
      data,
      status: response.status,
      headers: response.headers,
    };

    // Copy metrics key if present for interceptor tracking
    const metricsKey = (requestConfig as RequestConfig & { _metricsKey?: string })._metricsKey;
    if (metricsKey) {
      (apiResponse as ApiResponse<T> & { _metricsKey?: string })._metricsKey = metricsKey;
    }

    return ok(apiResponse);
  }

  try {
    const request = requestAndReadBody();
    return await (deadline ? Promise.race([request, deadline]) : request);
  } finally {
    // Fetch resolves at headers; the deadline also covers consuming the body.
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

/**
 * Build full URL with base URL, path, and query parameters
 */
function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | boolean | undefined | Array<string | number | boolean | undefined>>,
): string {
  // Remove trailing slash from base and leading slash from path
  const base = baseUrl.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  let url = `${base}${normalizedPath}`;

  // Add query parameters
  if (query) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(query)) {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item !== undefined) params.append(key, String(item));
        });
      } else if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    }

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  return url;
}

/**
 * Create an interceptor that adds headers
 */
export function createHeaderInterceptor(getHeaders: () => Record<string, string> | Promise<Record<string, string>>): Interceptor {
  return {
    async onRequest(config) {
      const headers = await getHeaders();
      return {
        ...config,
        headers: {
          ...config.headers,
          ...headers,
        },
      };
    },
  };
}
