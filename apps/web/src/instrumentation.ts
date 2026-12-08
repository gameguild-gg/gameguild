import { type Instrumentation } from 'next';
import { createRequestErrorReport } from './lib/server/request-error-report';

export const register = () => {};

export const onRequestError: Instrumentation.onRequestError = async (error, request, context): Promise<void> => {
  const telemetryEndpoint = process.env.TELEMETRY_ENDPOINT;
  const body = JSON.stringify(await createRequestErrorReport(error, request, context));
  if (telemetryEndpoint) {
    try {
      const response = await fetch(telemetryEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) return;
    } catch {
      // A failed delivery must use the same sanitized console fallback.
    }
  }
  console.error('Request Error:', body);
};
