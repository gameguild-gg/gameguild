import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CodingAssignmentContent } from "@/lib/coding-assignment/types";
import type { CodeSubmissionEnvelope } from '@game-guild/grading-adapter-code';

const mocks = vi.hoisted(() => ({
  buildPlan: vi.fn(),
  createWorkspace: vi.fn(),
  toDelivery: vi.fn(),
  editor: vi.fn(() => null),
  push: vi.fn(),
  seedFiles: vi.fn(),
  submit: vi.fn(),
  start: vi.fn(),
  storageKey: vi.fn(),
  banner: vi.fn(() => null),
  configureWorkers: vi.fn(),
}));

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock('@/lib/learning/configure-monaco-workers', () => ({ configureMonacoWorkers: mocks.configureWorkers }));
vi.mock("@/lib/coding-assignment/coding-surface-bridge", () => ({
  codingAssignmentToLearnerDelivery: mocks.toDelivery,
}));
vi.mock("@/lib/learning/grading-runtime-actions", () => ({
  startIndividualRuntimeSubmission: mocks.start,
  submitRuntimeSubmission: mocks.submit,
}));
vi.mock("@game-guild/coding-surface", () => ({
  CodingSurface: mocks.editor,
  buildCodingExecutionPlan: mocks.buildPlan,
  createCodingWorkspaceConfig: mocks.createWorkspace,
  codingWorkspaceStorageKey: mocks.storageKey,
}));
vi.mock("next/script", () => ({ default: () => null }));
vi.mock("./resolve-seed", () => ({ publicSeedFiles: mocks.seedFiles }));
vi.mock("./public-test-estimate-banner", () => ({
  PublicTestEstimateBanner: (props: ComponentProps<"div">) => {
    mocks.banner(props);
    return <div data-testid="estimate-banner" />;
  },
}));
vi.mock("@game-guild/ui/components/button", () => ({
  Button: ({
    children,
    ...props
  }: ComponentProps<"button"> & { children: ReactNode }) => (
    <button {...props}>{children}</button>
  ),
}));

import { CodingActivityClient } from "./coding-activity-client";

function assignment(language: string | undefined = "cpp") {
  return {
    Type: 'coding-assignment',
    Version: 1,
    ExerciseType: 'standard-io',
    Environment: { Language: language },
    Data: { Files: {} },
    Tests: { Public: [], Private: [] },
    Grading: { MaxScore: 100 },
  } as unknown as CodingAssignmentContent;
}

function renderActivity(
  overrides: Partial<ComponentProps<typeof CodingActivityClient>> = {},
) {
  return render(
    <CodingActivityClient
      assessmentId="assessment-1"
      enrollmentId="enrollment-1"
      courseId="course-1"
      slug="game-ai"
      assignment={assignment()}
      {...overrides}
    />,
  );
}

async function editorProps() {
  await screen.findByTestId("mock-editor");
  return mocks.editor.mock.calls.at(-1)![0] as Record<string, unknown>;
}

function readySession(
  props: Record<string, unknown>,
  delta: unknown = { schemaVersion: 1, files: [] },
) {
  const session = { getSubmission: vi.fn().mockResolvedValue(delta) };
  act(() => {
    (props.onSessionReady as (value: typeof session) => void)(session);
  });
  return session;
}

function submissionReceipt(response: CodeSubmissionEnvelope) {
  return { success: true, data: {
    submissionId: 'official-submission-1',
    definitionRevisionId: 'revision-1',
    execution: { submittedResponse: response },
  } };
}

const capturedResponse: CodeSubmissionEnvelope = {
  schemaVersion: 1, contentType: 'coding-assignment', payloadSchema: 'code-files',
  payload: { files: { '/home/user/main.cpp': { content: 'int main(){}', encoding: 'text' } } },
};

function capturedSubmission() {
  return { schemaVersion: 1, files: [
    { fileId: 'file-main', path: '/home/user/main.cpp', content: 'int main(){}', encoding: 'text' },
  ] };
}

describe("CodingActivityClient", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.seedFiles.mockReturnValue([
      { path: "main.cpp", content: "// seed", encoding: "text" },
    ]);
    mocks.buildPlan.mockReturnValue({ plan: { cases: [] } });
    mocks.createWorkspace.mockImplementation((language, files) => ({
      id: `workspace-${language}`,
      files,
    }));
    mocks.storageKey.mockImplementation((scope) => JSON.stringify(scope));
    mocks.toDelivery.mockImplementation((content) => ({
      ...content,
      schemaVersion: 1,
      exerciseType: content.ExerciseType,
      publicTests: content.Tests.Public,
    }));
    mocks.start.mockResolvedValue({ success: true, data: {
      submissionId: 'official-submission-1',
      definitionRevisionId: 'revision-1',
      execution: { delivery: { itemOrder: ['code'], items: { code: {
        adapterKey: 'code-assessment-type', adapterVersion: '1', learnerPayload: { definition: assignment() },
      } } } },
    } });
    mocks.editor.mockImplementation(() => <div data-testid="mock-editor" />);
  });

  it("loads the browser editor and builds the default public workspace", async () => {
    renderActivity({ assignment: assignment(null as unknown as string) });
    expect(screen.getByTestId("ide-skeleton")).toBeInTheDocument();

    const props = await editorProps();
    expect(mocks.configureWorkers).toHaveBeenCalledOnce();
    expect(mocks.configureWorkers.mock.invocationCallOrder[0]).toBeLessThan(mocks.editor.mock.invocationCallOrder[0]!);
    expect(mocks.buildPlan).toHaveBeenCalledWith(expect.anything(), "public");
    expect(mocks.createWorkspace).toHaveBeenCalledWith("cpp", {
      "main.cpp": { encoding: "text", content: "// seed" },
    });
    expect(mocks.storageKey).not.toHaveBeenCalled();
    expect(props).toMatchObject({
      mode: "learner",
      manifestUrl: "/emception/manifest.json",
      maxScore: 100,
      passingScore: 60,
      enableWorkspace: false,
    });
    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
  });

  it("overlays prior submissions and namespaces local drafts by user", async () => {
    mocks.start.mockResolvedValue({ success: true, data: {
      submissionId: 'official-submission-1',
      definitionRevisionId: 'revision-1',
      execution: { delivery: { itemOrder: ['code'], items: { code: {
        adapterKey: 'code-assessment-type', adapterVersion: '1', learnerPayload: { definition: assignment('c') },
      } } } },
    } });
    renderActivity({
      userId: "user-1",
      tenantId: "tenant-1",
      manifestUrl: "/manifest.json",
      assignment: assignment("c"),
      submissionFiles: [
        { path: "main.cpp", content: "// restored", encoding: "text" },
        { path: "notes.txt", content: "notes", encoding: "text" },
      ],
    });

    const props = await editorProps();
    expect(mocks.createWorkspace).toHaveBeenCalledWith("c", {
      "main.cpp": { encoding: "text", content: "// restored" },
      "notes.txt": { encoding: "text", content: "notes" },
    });
    expect(mocks.storageKey).toHaveBeenCalledWith({
      tenantId: "tenant-1",
      assessmentRevisionId: "revision-1",
      actorId: "user-1",
      attemptId: "official-submission-1",
      workspaceId: "workspace-c",
    });
    expect(props.enableWorkspace).toBe(true);
    expect(props.manifestUrl).toBe("/manifest.json");
  });

  it("renders the public estimate after an editor run", async () => {
    renderActivity();
    const props = await editorProps();
    const report = { passed: 1, failed: 0, cases: [] };
    act(() => {
      (props.onPreviewRun as (value: unknown) => void)({ report });
    });

    expect(screen.getByTestId("estimate-banner")).toBeInTheDocument();
    expect(mocks.banner).toHaveBeenCalledWith(
      expect.objectContaining({
        report,
        plan: { cases: [] },
        maxScore: 100,
        passingScore: 60,
      }),
    );
  });

  it("submits a session delta once and navigates after success", async () => {
    const pending = Promise.withResolvers<ReturnType<typeof submissionReceipt>>();
    mocks.submit.mockReturnValue(pending.promise);
    renderActivity();
    const props = await editorProps();
    const submission = { schemaVersion: 1, files: [
      { fileId: "file-main", path: "/home/user/main.cpp", content: "int main(){}", encoding: "text" },
    ] };
    const session = readySession(props, submission);
    const submitButton = screen.getByRole("button", { name: "Submit" });
    const form = submitButton.closest("form")!;

    fireEvent.submit(form);
    await screen.findByRole("button", { name: "Submitting…" });
    fireEvent.submit(form);
    expect(mocks.submit).toHaveBeenCalledTimes(1);

    pending.resolve(submissionReceipt(capturedResponse));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Submission received",
    );
    expect(session.getSubmission).toHaveBeenCalledOnce();
    expect(mocks.submit).toHaveBeenCalledWith('official-submission-1', {
      schemaVersion: 1, contentType: 'coding-assignment', payloadSchema: 'code-files',
      payload: { files: { '/home/user/main.cpp': { content: 'int main(){}', encoding: 'text' } } },
    }, expect.any(String));
    expect(mocks.push).toHaveBeenCalledWith(
      "/learn/courses/game-ai/activities",
    );
  });

  it('latches duplicate events before an asynchronous editor capture completes', async () => {
    mocks.submit.mockResolvedValue(submissionReceipt(capturedResponse));
    const pending = Promise.withResolvers<ReturnType<typeof capturedSubmission>>();
    renderActivity();
    const props = await editorProps();
    const session = readySession(props);
    session.getSubmission.mockReturnValue(pending.promise);
    const form = screen.getByRole('button', { name: 'Submit' }).closest('form')!;

    act(() => { fireEvent.submit(form); fireEvent.submit(form); });
    await waitFor(() => expect(session.getSubmission).toHaveBeenCalledOnce());
    expect((await editorProps()).readOnly).toBe(true);
    expect(mocks.submit).not.toHaveBeenCalled();
    await act(async () => pending.resolve(capturedSubmission()));
    await screen.findByText(/Submission received/);
    expect(mocks.submit).toHaveBeenCalledOnce();
  });

  it.each([0, 400, 401, 403, 408, 409, 422, 429, 500, undefined])('retries an unconfirmed response without recapturing files (status=%s)', async (status) => {
    mocks.submit.mockResolvedValueOnce({ success: false, error: 'Acknowledgement unavailable.', status })
      .mockResolvedValueOnce(submissionReceipt(capturedResponse));
    renderActivity();
    const props = await editorProps();
    const delta = capturedSubmission();
    const session = readySession(props, delta);
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await screen.findByRole('alert');
    expect((await editorProps()).readOnly).toBe(true);
    delta.files[0]!.content = 'changed after capture';
    fireEvent.click(screen.getByRole('button', { name: 'Retry submission' }));
    await screen.findByText(/Submission received/);

    expect(session.getSubmission).toHaveBeenCalledOnce();
    expect(mocks.submit).toHaveBeenCalledTimes(2);
    const first = mocks.submit.mock.calls[0]!;
    const second = mocks.submit.mock.calls[1]!;
    expect(first[1]).toEqual(capturedResponse);
    expect(second).toEqual(first);
    expect(mocks.push).toHaveBeenCalledOnce();
  });

  it('captures again after an editor failure that never created an intent', async () => {
    mocks.submit.mockResolvedValue(submissionReceipt(capturedResponse));
    renderActivity();
    const session = readySession(await editorProps(), capturedSubmission());
    session.getSubmission.mockRejectedValueOnce(new Error('Capture unavailable.'));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await screen.findByRole('alert');
    expect((await editorProps()).readOnly).toBe(false);
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await screen.findByText(/Submission received/);
    expect(session.getSubmission).toHaveBeenCalledTimes(2);
    expect(mocks.submit).toHaveBeenCalledOnce();
  });

  it.each(['attempt', 'revision', 'files', 'missing'] as const)('does not acknowledge a mismatched server receipt (%s)', async (part) => {
    const receipt = submissionReceipt(capturedResponse);
    if (part === 'attempt') receipt.data.submissionId = 'another-attempt';
    if (part === 'revision') receipt.data.definitionRevisionId = 'another-revision';
    if (part === 'files') receipt.data.execution.submittedResponse = { ...capturedResponse, payload: { files: {} } };
    mocks.submit.mockResolvedValue(part === 'missing' ? { success: true, data: null } : receipt);
    renderActivity();
    readySession(await editorProps(), capturedSubmission());
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The submission could not be confirmed.');
    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.queryByText(/Submission received/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry submission' })).toBeEnabled();
  });

  it('does not send a captured response after the authenticated actor changes', async () => {
    const pending = Promise.withResolvers<ReturnType<typeof capturedSubmission>>();
    const view = renderActivity({ userId: 'learner-a', tenantId: 'tenant-1' });
    const session = readySession(await editorProps());
    session.getSubmission.mockReturnValue(pending.promise);
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    view.rerender(<CodingActivityClient assessmentId="assessment-1" enrollmentId="enrollment-1"
      courseId="course-1" slug="game-ai" assignment={assignment()} userId="learner-b" tenantId="tenant-1" />);
    await act(async () => pending.resolve(capturedSubmission()));
    expect(mocks.start).toHaveBeenCalledTimes(2);
    expect(mocks.submit).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('ignores a delayed acknowledgement after leaving the activity', async () => {
    const pending = Promise.withResolvers<ReturnType<typeof submissionReceipt>>();
    mocks.submit.mockReturnValue(pending.promise);
    const view = renderActivity();
    readySession(await editorProps(), capturedSubmission());
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledOnce());
    view.unmount();
    await act(async () => pending.resolve(submissionReceipt(capturedResponse)));
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("submits an empty canonical submission", async () => {
    mocks.submit.mockResolvedValue({
      success: false,
      error: "Submission rejected.", status: 400,
    });
    renderActivity();
    const props = await editorProps();
    const submission = { schemaVersion: 1, files: [] };
    readySession(props, submission);

    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Submission rejected.",
    );
    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Retry submission" })).toBeEnabled();
  });

  it('fails closed without a published Code revision', async () => {
    mocks.start.mockResolvedValue({ success: false, error: 'No published executable revision.' });
    renderActivity();
    expect(await screen.findByRole('alert')).toHaveTextContent('No published executable revision.');
    expect(mocks.editor).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    expect(mocks.start).toHaveBeenCalledWith('assessment-1', 'enrollment-1', expect.any(String));
  });

  it('uses the frozen official definition instead of the current authoring draft', async () => {
    const adapterVersion = '1';
    const frozen = assignment();
    frozen.Grading.MaxScore = 80;
    mocks.start.mockResolvedValue({ success: true, data: {
      submissionId: 'official-submission-1',
      execution: { delivery: { itemOrder: ['code'], items: { code: {
        adapterKey: 'code-assessment-type', adapterVersion, learnerPayload: { definition: frozen },
      } } } },
    } });
    renderActivity({ assignment: assignment() });
    expect(await editorProps()).toMatchObject({ definition: frozen, maxScore: 80 });
  });

  it('rejects an unknown Code adapter before opening the editor or submitting', async () => {
    mocks.start.mockResolvedValue({ success: true, data: {
      submissionId: 'official-submission-1',
      execution: { delivery: { itemOrder: ['code'], items: { code: {
        adapterKey: 'code-assessment-type', adapterVersion: '2', learnerPayload: { definition: assignment() },
      } } } },
    } });
    renderActivity();
    expect(await screen.findByRole('alert')).toHaveTextContent('unavailable adapter version');
    expect(mocks.editor).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it.each([false, true])('restores submitted files and exposes only released feedback (released=%s)', async (released) => {
    mocks.start.mockResolvedValue({ success: true, data: {
      submissionId: 'official-submission-1',
      execution: {
        delivery: { itemOrder: ['code'], items: { code: {
          adapterKey: 'code-assessment-type', adapterVersion: '1', learnerPayload: { definition: assignment() },
        } } },
        submittedResponse: { payload: { files: { 'main.cpp': { content: '// official submission', encoding: 'text' } } } },
        instructorVisibleResult: { score: 9000, maxScore: 10000, feedback: 'Private draft feedback' },
        learnerVisibleResult: released ? { score: 7500, maxScore: 10000, feedback: 'Released feedback' } : null,
      },
    } });
    renderActivity({ userId: 'learner-a', tenantId: 'tenant-1', submissionFiles: [{ path: 'main.cpp', content: '// mutable draft', encoding: 'text' }] });
    const props = await editorProps();
    readySession(props);
    expect(props.enableWorkspace).toBe(false);
    expect(props.readOnly).toBe(true);
    expect(mocks.createWorkspace).toHaveBeenLastCalledWith('cpp', {
      'main.cpp': { content: '// official submission', encoding: 'text' },
    });
    expect(screen.getByRole('status')).toHaveTextContent('Submission received');
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    fireEvent.submit(screen.getByRole('button', { name: 'Submit' }).closest('form')!);
    expect(mocks.submit).not.toHaveBeenCalled();
    expect(screen.queryByText('Private draft feedback')).not.toBeInTheDocument();
    if (released) {
      expect(screen.getByRole('status')).toHaveTextContent('Score: 75 / 100');
      expect(screen.getByRole('status')).toHaveTextContent('Released feedback');
    } else {
      expect(screen.getByRole('status')).toHaveTextContent('when available');
      expect(screen.queryByText('Released feedback')).not.toBeInTheDocument();
    }
  });

  it.each([
    [new Error("Network unavailable."), "Network unavailable."],
    ["offline", "Unable to submit the coding activity."],
  ])(
    "shows unexpected submission failures without trapping the form",
    async (error, expected) => {
      mocks.submit.mockRejectedValue(error);
      renderActivity();
      const props = await editorProps();
      readySession(props);

      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(expected);
      expect(screen.getByRole("button", { name: "Retry submission" })).toBeEnabled();
    },
  );

  it.each([
    [new Error("Editor bundle unavailable."), "Editor bundle unavailable."],
    ["editor-import-failed", "Unable to load the coding editor."],
  ])("shows a stable editor loading failure", async (error, expected) => {
    renderActivity({ loadEditor: vi.fn().mockRejectedValue(error) });
    expect(await screen.findByRole("alert")).toHaveTextContent(expected);
  });

  it('keeps released feedback readable when the editor bundle cannot load', async () => {
    mocks.start.mockResolvedValue({ success: true, data: {
      submissionId: 'official-submission-1', definitionRevisionId: 'revision-1',
      execution: {
        delivery: { itemOrder: ['code'], items: { code: {
          adapterKey: 'code-assessment-type', adapterVersion: '1', learnerPayload: { definition: assignment() },
        } } },
        submittedResponse: { payload: { files: {} } },
        learnerVisibleResult: { score: 7500, maxScore: 10000, feedback: 'Released feedback remains available.' },
      },
    } });
    renderActivity({ loadEditor: vi.fn().mockRejectedValue(new Error('Editor bundle unavailable.')) });
    expect(await screen.findByRole('alert')).toHaveTextContent('Editor bundle unavailable.');
    expect(screen.getByRole('status')).toHaveTextContent('Score: 75 / 100');
    expect(screen.getByRole('status')).toHaveTextContent('Released feedback remains available.');
    expect(mocks.submit).not.toHaveBeenCalled();
  });

  it("requires a fresh editor session when the enrollment changes", async () => {
    const view = renderActivity();
    readySession(await editorProps());
    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
    const firstRuntime = await mocks.start.mock.results[0]!.value;
    const pending = Promise.withResolvers<typeof firstRuntime>();
    mocks.start.mockReturnValueOnce(pending.promise);

    view.rerender(<CodingActivityClient assessmentId="assessment-1" enrollmentId="enrollment-2"
      courseId="course-1" slug="game-ai" assignment={assignment()} />);
    expect(screen.queryByTestId('mock-editor')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    await waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(2));
    expect(mocks.start.mock.calls[1]![1]).toBe('enrollment-2');
    expect(mocks.start.mock.calls[1]![2]).not.toBe(mocks.start.mock.calls[0]![2]);

    await act(async () => {
      pending.resolve({ ...firstRuntime, data: { ...firstRuntime.data, submissionId: 'official-submission-2' } });
    });
    const nextEditor = await editorProps();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    readySession(nextEditor);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  });

  it("does not update state after unmounting while a successful editor import settles", async () => {
    const pending = Promise.withResolvers<() => null>();
    const view = renderActivity({ loadEditor: () => pending.promise });
    view.unmount();
    pending.resolve(() => null);
    await waitFor(() => expect(mocks.editor).not.toHaveBeenCalled());
  });

  it("does not update state after unmounting while a failed editor import settles", async () => {
    const pending = Promise.withResolvers<never>();
    const view = renderActivity({ loadEditor: () => pending.promise });
    view.unmount();
    pending.reject(new Error("late failure"));
    await Promise.resolve();
  });
});
