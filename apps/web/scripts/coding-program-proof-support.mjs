// @ts-check
import assert from 'node:assert/strict';
/** @typedef {{ status: string, waitingForInput: boolean, output: { stdout: string } }} ProgramObservation */
/** @typedef {Window & { program?: { getState(): ProgramObservation } }} ProgramWindow */

/**
 * Keep the bounded compiler wait separate from the existing input oracle.
 * @param {import('playwright').Page} page
 * @param {string} prompt
 * @returns {Promise<void>}
 */
export async function waitForCodingProgramInput(page, prompt) {
  await page.waitForFunction(() => {
    const program = (/** @type {ProgramWindow} */ (window)).program;
    if (!program) throw new Error('Program fixture is unavailable.');
    const state = program.getState();
    return !['idle', 'loading', 'building'].includes(state.status);
  }, undefined, { timeout: 120_000 });
  const ready = await page.evaluate(() => {
    const program = (/** @type {ProgramWindow} */ (window)).program;
    if (!program) throw new Error('Program fixture is unavailable.');
    return program.getState();
  });
  assert.equal(ready.status, 'running', 'Program must be running before waiting for interactive input.');
  await page.waitForFunction(expected => {
    const program = (/** @type {ProgramWindow} */ (window)).program;
    if (!program) throw new Error('Program fixture is unavailable.');
    const state = program.getState();
    return state.waitingForInput && state.output.stdout === expected;
  }, prompt, { timeout: 20_000 });
}
