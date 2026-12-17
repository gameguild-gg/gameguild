// @vitest-environment node

import { describe, expect, it } from "vitest";
import { getGradingScenarioLabModel } from "./service.server";

describe("grading scenario service", () => {
  it("loads quiz through the adapter registry without exposing it in the core service", async () => {
    const model = await getGradingScenarioLabModel();
    const adapter = model.adapters.find(
      (candidate) => candidate.key === "quiz",
    );

    expect(adapter).toBeDefined();
    expect(adapter?.defaultScenarioKey).toBe("review-matrix");
    expect(adapter?.scenarios.length).toBeGreaterThan(0);
    expect(
      adapter?.scenarios
        .find((scenario) => scenario.key === "review-matrix")
        ?.targets.map((target) => target.key),
    ).toContain("automated-instructor");
    expect(
      adapter?.capabilityCatalog.some(
        (entry) => entry.id === "QG-REVIEW-AUTOMATED-INSTRUCTOR-001",
      ),
    ).toBe(true);
    const aiProvider = adapter?.scenarios.find(
      (scenario) => scenario.key === "ai-review",
    )?.targets[0]?.reviewProvider;
    expect(aiProvider?.key).toBeTruthy();
    expect(aiProvider?.policyVersion).toBeTruthy();
    expect(model.states.some((state) => state.adapterKey === "quiz")).toBe(
      true,
    );
  });

  it('registers coding beside quiz with individual exercise selection and no automatic learner answers', async () => {
    const model = await getGradingScenarioLabModel();
    const code = model.adapters.find((adapter) => adapter.key === 'code');
    expect(code?.defaultScenarioKey).toBe('basic-coding');
    expect(code?.scenarios[0]?.targets.map((target) => target.key)).toEqual(['function', 'standard-io']);
    expect(code?.checkpoints).toEqual(['authoring-ready', 'learner-ready']);
    expect(code?.operations).toEqual([
      { key: 'revoke-staff-review', label: 'Revoke staff review', checkpoint: 'learner-ready' },
      { key: 'restore-staff-review', label: 'Restore staff review', checkpoint: 'learner-ready' },
    ]);
    expect(model.adapters.find(adapter => adapter.key === 'quiz')?.operations).toBeUndefined();
    expect(model.states.some((state) => state.adapterKey === 'code')).toBe(true);
  });
});
