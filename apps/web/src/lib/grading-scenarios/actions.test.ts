// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GradingScenarioState } from "./contracts";

const mocks = vi.hoisted(() => ({
  access: vi.fn(),
  inspect: vi.fn(),
  operate: vi.fn(),
  prepare: vi.fn(),
  reset: vi.fn(),
  verify: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("./access.server", () => ({
  getGradingScenarioLabAccess: mocks.access,
}));
vi.mock("./service.server", () => ({
  inspectGradingScenario: mocks.inspect,
  operateGradingScenario: mocks.operate,
  prepareGradingScenario: mocks.prepare,
  resetGradingScenario: mocks.reset,
  verifyGradingScenario: mocks.verify,
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

import {
  inspectGradingScenarioAction,
  operateGradingScenarioAction,
  prepareGradingScenarioAction,
  resetGradingScenarioAction,
} from "./actions";

const state: GradingScenarioState = {
  adapterKey: "quiz",
  scenarioKey: "review-matrix",
  health: "ready",
  prepared: true,
  runId: "run-1",
  marker: "marker-1",
  declaredCheckpoint: "learner-ready",
  confirmedCheckpoint: "learner-ready",
  nextCheckpoint: "review-ready",
  updatedAt: "2026-10-20T12:00:00.000Z",
  diagnostic: null,
  targets: [],
  personas: [],
  links: [],
  checks: [],
};

describe("grading scenario actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("API_URL", "http://localhost:8080");
    mocks.access.mockResolvedValue({
      allowed: true,
      webBaseUrl: "http://localhost:3000",
      reason: "allowed",
    });
    mocks.inspect.mockResolvedValue(state);
    mocks.prepare.mockResolvedValue({ state, progress: ["prepared"] });
    mocks.operate.mockResolvedValue({ state, progress: [] });
    mocks.reset.mockResolvedValue({
      scenario: "review-matrix",
      removed: ["owned course"],
      skipped: [],
      failures: [],
    });
  });

  it("prepares a deduplicated selection with server-owned endpoints", async () => {
    const result = await prepareGradingScenarioAction({
      adapterKey: " quiz ",
      scenarioKey: " review-matrix ",
      targetKeys: ["automated", "automated"],
      checkpoint: " learner-ready ",
      fresh: true,
    });

    expect(result.success).toBe(true);
    expect(mocks.prepare).toHaveBeenCalledWith("quiz", {
      scenarioKey: "review-matrix",
      targetKeys: ["automated"],
      checkpoint: "learner-ready",
      fresh: true,
      apiBaseUrl: "http://localhost:8080",
      webBaseUrl: "http://localhost:3000",
      onProgress: expect.any(Function),
    });
  });

  it('dispatches a declared operation with only the authenticated operator origin', async () => {
    expect(await operateGradingScenarioAction({ adapterKey: 'code', scenarioKey: 'basic-coding', operationKey: 'revoke-staff-review' }))
      .toMatchObject({ success: true, message: 'Scenario operation completed.', state });
    expect(mocks.operate).toHaveBeenCalledWith('code', 'basic-coding', 'revoke-staff-review', 'http://localhost:3000');
  });

  it('rejects authorization coordinates rather than forwarding caller-controlled actor, scope or credentials', async () => {
    for (const key of ['actorId', 'tenantId', 'courseId', 'token', 'webBaseUrl', 'permissions']) {
      expect(await operateGradingScenarioAction({ adapterKey: 'code', scenarioKey: 'basic-coding', operationKey: 'revoke-staff-review',
        ...{ [key]: 'untrusted' },
      })).toMatchObject({ success: false });
    }
    expect(mocks.operate).not.toHaveBeenCalled();
  });

  it('denies every unavailable operator context before dispatching a scenario operation', async () => {
    for (const reason of ['disabled', 'non-local', 'unauthenticated', 'forbidden']) {
      mocks.access.mockResolvedValue({ allowed: false, webBaseUrl: null, reason });
      expect(await operateGradingScenarioAction({ adapterKey: 'code', scenarioKey: 'basic-coding', operationKey: 'revoke-staff-review' }))
        .toMatchObject({ success: false, error: expect.stringMatching(/unavailable/) });
    }
    expect(mocks.operate).not.toHaveBeenCalled();
  });

  it('retains mutation failures without returning success or invalidating the displayed state', async () => {
    mocks.operate.mockRejectedValue(new Error('Staff access did not become effective.'));
    expect(await operateGradingScenarioAction({ adapterKey: 'code', scenarioKey: 'basic-coding', operationKey: 'revoke-staff-review' }))
      .toEqual({ success: false, error: 'Staff access did not become effective.' });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("refreshes state without running verification", async () => {
    const result = await inspectGradingScenarioAction({
      adapterKey: "quiz",
      scenarioKey: "review-matrix",
    });

    expect(result).toMatchObject({ success: true, state });
    expect(mocks.inspect).toHaveBeenCalledWith("quiz", "review-matrix");
    expect(mocks.verify).not.toHaveBeenCalled();
  });

  it("fails closed when the lab is unavailable", async () => {
    mocks.access.mockResolvedValue({
      allowed: false,
      webBaseUrl: null,
      reason: "forbidden",
    });

    await expect(
      inspectGradingScenarioAction({
        adapterKey: "quiz",
        scenarioKey: "review-matrix",
      }),
    ).resolves.toMatchObject({
      success: false,
      error: expect.stringMatching(/unavailable/),
    });
    expect(mocks.inspect).not.toHaveBeenCalled();
  });

  it("keeps the ownership manifest when cleanup reports failures", async () => {
    mocks.reset.mockResolvedValue({
      scenario: "review-matrix",
      removed: [],
      skipped: [],
      failures: ["course deletion failed"],
    });

    const result = await resetGradingScenarioAction({
      adapterKey: "quiz",
      scenarioKey: "review-matrix",
    });

    expect(result).toMatchObject({
      success: false,
      error: expect.stringMatching(/course deletion failed/),
    });
    expect(mocks.inspect).not.toHaveBeenCalled();
  });
});
