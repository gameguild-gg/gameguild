import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GradingScenarioLabModel } from "@/lib/grading-scenarios/contracts";

vi.mock("@/lib/grading-scenarios/actions", () => ({
  inspectGradingScenarioAction: vi.fn(),
  operateGradingScenarioAction: vi.fn(),
  prepareGradingScenarioAction: vi.fn(),
  resetGradingScenarioAction: vi.fn(),
  verifyGradingScenarioAction: vi.fn(),
}));

import { GradingScenarioLab } from "./grading-scenario-lab";
import { operateGradingScenarioAction, resetGradingScenarioAction } from '@/lib/grading-scenarios/actions';

const NON_SECRET_TEST_PASSWORD = ["scenario", "fixture"].join("-");

const model: GradingScenarioLabModel = {
  adapters: [
    {
      key: "code",
      title: "Code grading",
      targetLabel: "assignment",
      targetLabelPlural: "assignments",
      defaultScenarioKey: "compiler-review",
      checkpoints: ["authoring-ready", "learner-ready", "released"],
      scenarios: [
        {
          key: "compiler-review",
          title: "Compiler and instructor review",
          subject: "individual",
          targets: [
            {
              key: "rust-exercise",
              title: "Rust exercise",
              kind: "code",
              workflow: ["AutomatedReview", "InstructorReview"],
              capability: "code-answer/v1",
              validationCaseId: "CODE-REVIEW-001",
              maxCheckpoint: "released",
              reviewProvider: null,
            },
          ],
        },
      ],
      capabilityCatalog: [
        {
          id: "CODE-REVIEW-001",
          suite: "review",
          capability: "Compiler and instructor review",
          automation: "browser",
          requirement: "required",
          status: "partial",
          owner: "code",
          reason: null,
          tracking: null,
          targetKey: "rust-exercise",
        },
      ],
    },
  ],
  states: [
    {
      adapterKey: "code",
      scenarioKey: "compiler-review",
      health: "ready",
      prepared: true,
      runId: "run-code-1",
      marker: "scenario-code-1",
      declaredCheckpoint: "learner-ready",
      confirmedCheckpoint: "learner-ready",
      nextCheckpoint: "released",
      updatedAt: "2026-10-19T12:00:00.000Z",
      diagnostic: null,
      targets: [
        {
          key: "rust-exercise",
          title: "Rust exercise",
          declaredCheckpoint: "learner-ready",
          confirmedCheckpoint: "learner-ready",
        },
      ],
      personas: [
        {
          key: "instructor",
          label: "Instructor",
          email: "instructor1@scenario.test",
          username: "instructor-1",
          password: NON_SECRET_TEST_PASSWORD,
          userId: "user-1",
        },
      ],
      links: [
        {
          key: "workspace",
          label: "Assignment workspace",
          href: "http://localhost:3000/workspace/code",
          audience: "Instructor",
          targetKey: "rust-exercise",
        },
      ],
      checks: [
        {
          name: "Assignment persisted",
          ok: true,
          detail: "The adapter confirmed its persisted state.",
        },
      ],
    },
  ],
};

describe("GradingScenarioLab", () => {
  it('revokes/restores staff through explicit Code-owned commands without resetting a scenario', async () => {
    const basic = structuredClone(model);
    basic.adapters[0].defaultScenarioKey = 'basic-coding';
    basic.adapters[0].scenarios[0].key = 'basic-coding';
    basic.states[0].scenarioKey = 'basic-coding';
    basic.adapters[0].operations = [
      { key: 'revoke-staff-review', label: 'Revoke staff review', checkpoint: 'learner-ready' },
      { key: 'restore-staff-review', label: 'Restore staff review', checkpoint: 'learner-ready' },
    ];
    vi.mocked(operateGradingScenarioAction).mockResolvedValue({ success: true, message: 'Scenario operation completed.',
      state: { ...basic.states[0], health: 'unhealthy', confirmedCheckpoint: null }, progress: [] });
    render(<GradingScenarioLab initialModel={basic} />);
    fireEvent.click(screen.getByRole('button', { name: 'Revoke staff review', exact: true }));
    await waitFor(() => expect(operateGradingScenarioAction).toHaveBeenCalledWith({ adapterKey: 'code', scenarioKey: 'basic-coding', operationKey: 'revoke-staff-review' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Scenario operation completed.');
    expect(screen.getByText('Needs attention')).toBeVisible();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Restore staff review', exact: true })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Restore staff review', exact: true }));
    await waitFor(() => expect(operateGradingScenarioAction).toHaveBeenCalledWith({ adapterKey: 'code', scenarioKey: 'basic-coding', operationKey: 'restore-staff-review' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
  it("renders a non-quiz adapter through the generic grading contracts", () => {
    render(<GradingScenarioLab initialModel={model} />);

    expect(screen.getByLabelText("Grading adapter")).toHaveValue("code");
    expect(screen.getByRole("heading", { name: /assignments/i })).toBeVisible();
    expect(screen.getAllByText("Rust exercise").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: /Assignment workspace/ }),
    ).toHaveAttribute("href", "http://localhost:3000/workspace/code");
    expect(screen.getByText("Instructor")).toBeVisible();
    expect(screen.getByText("Assignment persisted")).toBeVisible();
    expect(screen.getByText("CODE-REVIEW-001")).toBeVisible();
    expect(screen.queryByText(/quiz/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Revoke staff review', exact: true })).not.toBeInTheDocument();
  });

  it('closes the confirmation on dispatch so reset feedback is not hidden behind an inert dialog', async () => {
    vi.mocked(resetGradingScenarioAction).mockResolvedValue({ success: false, error: 'Owned cleanup needs attention.' });
    render(<GradingScenarioLab initialModel={model} />);
    fireEvent.click(screen.getByTestId('grading-scenario-reset-trigger'));
    expect(screen.getByRole('alertdialog')).toBeVisible();
    fireEvent.click(screen.getByTestId('grading-scenario-reset-confirm'));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent('Owned cleanup needs attention.');
    expect(resetGradingScenarioAction).toHaveBeenCalledWith({ adapterKey: 'code', scenarioKey: 'compiler-review' });
  });
});
