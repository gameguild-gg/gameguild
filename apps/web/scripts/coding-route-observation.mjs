// @ts-check

/**
 * Observe the requests awaited by one browser action; report handler failures
 * through that action so its owner's finally blocks can restore resources.
 * @template T
 * @param {Pick<import('playwright/test').Page, 'route' | 'unroute'>} page
 * @param {string} matcher
 * @param {(route: import('playwright/test').Route) => Promise<void>} observe
 * @param {() => Promise<T>} action
 * @returns {Promise<T>}
 */
export async function observeCodingRoute(page, matcher, observe, action) {
  /** @type {PromiseWithResolvers<never>} */
  const failed = Promise.withResolvers();
  /** @param {import('playwright/test').Route} route */
  const handler = route => Promise.resolve().then(() => observe(route)).catch(failed.reject);
  await page.route(matcher, handler);
  try {
    return await Promise.race([Promise.resolve().then(action), failed.promise]);
  } finally {
    await page.unroute(matcher, handler);
  }
}
