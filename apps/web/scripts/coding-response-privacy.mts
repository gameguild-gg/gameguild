import type { Page, Request } from 'playwright/test';

export interface CodingResponsePrivacyCollector {
  readonly pending: readonly Promise<void>[];
  readonly pendingReads: number;
  readonly scannedResponses: number;
  finish(): Promise<void>;
}

/** End completed-response observation, then drain its reads before context closure. */
export function observeCodingResponsePrivacy(
  page: Page, marker: string, onLeak: () => void, onError: (message: string) => void,
): CodingResponsePrivacyCollector {
  const pending: Promise<void>[] = [];
  let reading = 0;
  let scanned = 0;
  let closing: Promise<void> | undefined;
  const completed = (request: Request) => {
    if (!['document', 'fetch', 'xhr'].includes(request.resourceType())) return;
    reading++;
    const scan = (async () => {
      const response = await request.response();
      if (!response?.ok() || !/text\/html|text\/x-component|application\/json/.test(response.headers()['content-type'] ?? '')) return;
      const body = await response.text();
      scanned++;
      if (body.includes(marker)) {
        onLeak();
        onError('A learner-visible response contains protected fixture data.');
      }
    })().catch((error: unknown) => {
      onError(error instanceof Error ? error.message : 'Response privacy observation failed.');
    }).finally(() => { reading--; });
    pending.push(scan);
  };
  page.on('requestfinished', completed);
  return {
    pending,
    get pendingReads() { return reading; },
    get scannedResponses() { return scanned; },
    finish() {
      closing ??= (async () => {
        page.off('requestfinished', completed);
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            Promise.all(pending),
            new Promise<never>((_resolve, reject) => {
              timer = setTimeout(() => reject(new Error('Privacy observation still has an unfinished response-body read.')), 30_000);
            }),
          ]);
        } finally {
          if (timer) clearTimeout(timer);
        }
      })();
      return closing;
    },
  };
}
