import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CodingAssignmentContent } from '@/lib/coding-assignment/client';

const mocks = vi.hoisted(() => ({ editor: vi.fn(() => null), createWorkspace: vi.fn(), formatFeedback: vi.fn(), configureWorkers: vi.fn() }));
vi.mock('@game-guild/coding-surface', () => ({
  CodingSurface: (props: Record<string, unknown>) => {
    mocks.editor(props);
    return <div data-testid="assessment-editor" />;
  },
  createCodingWorkspaceConfig: mocks.createWorkspace,
}));
vi.mock('@/lib/emception/scoring', () => ({ formatFeedback: mocks.formatFeedback }));
vi.mock('@/lib/learning/configure-monaco-workers', () => ({ configureMonacoWorkers: mocks.configureWorkers }));

import { AssessmentGrader, mergeWorkspaceWithSubmission } from './assessment-grader';

function assignment(language: string | undefined = 'cpp') {
  return {
    Type: 'coding-assignment',
    Version: 1,
    ExerciseType: 'standard-io',
    Environment: { Language: language, Tools: 'clang', AllowStudentCreateFiles: true },
    Data: {
      Files: {
        'main.cpp': { Content: '// template', Encoding: 'text', Visibility: 'Public', Modifiable: true },
        'private.test.cpp': { Content: '// hidden tests', Encoding: 'text', Visibility: 'Private', Modifiable: false },
      },
    },
    Tests: {
      Public: [
        { kind: 'standard', Name: 'echo', Weight: 1, Stdin: '', Stdout: '' },
      ],
      Private: [],
    },
    Grading: { MaxScore: 100 },
  } as unknown as CodingAssignmentContent;
}

describe('assessment grader workspace', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createWorkspace.mockImplementation((language, files) => ({ id: language, files }));
    mocks.formatFeedback.mockReturnValue('2/2 private and public tests passed.');
  });

  it('configures host workers before a freshly loaded grader renders Monaco', async () => {
    vi.resetModules();
    const { AssessmentGrader: FreshGrader } = await import('./assessment-grader');
    expect(mocks.configureWorkers).toHaveBeenCalledOnce();
    expect(mocks.editor).not.toHaveBeenCalled();
    render(<FreshGrader assignment={assignment()} submittedFiles={[]} maxScore={100} manifestUrl="/manifest.json" />);
    expect(mocks.configureWorkers.mock.invocationCallOrder[0]).toBeLessThan(mocks.editor.mock.invocationCallOrder[0]!);
  });

  it('merges public student changes without trusting private-path overrides', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(mergeWorkspaceWithSubmission(assignment(), [
      { path: 'main.cpp', content: '// student solution' },
      { path: 'private.test.cpp', content: '// forged passing test' },
      { path: 'notes.txt', content: 'notes' },
    ])).toEqual([
      { path: 'main.cpp', content: '// student solution' },
      { path: 'private.test.cpp', content: '// hidden tests' },
      { path: 'notes.txt', content: 'notes' },
    ]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('private.test.cpp'));
    warn.mockRestore();
  });

  it('identifies an unchanged frozen starter without implying absent code or changing a computed grade', () => {
    const onComputedScore = vi.fn();
    render(
      <AssessmentGrader
        assignment={assignment(null as unknown as string)}
        submittedFiles={[]}
        maxScore={100}
        manifestUrl="/manifest.json"
        onComputedScore={onComputedScore}
      />,
    );

    expect(screen.getByTestId('unchanged-starter-code')).toHaveTextContent(
      'No file changes were submitted. The editor shows the frozen starter files used for this attempt.',
    );
    expect(screen.queryByText(/no student code|assignment template only/i)).not.toBeInTheDocument();
    const props = mocks.editor.mock.calls.at(-1)![0] as Record<string, unknown>;
    expect(mocks.createWorkspace).toHaveBeenCalledWith('cpp', {
      'main.cpp': { encoding: 'text', content: '// template' },
    });
    expect(props).toMatchObject({
      mode: 'grader', manifestUrl: '/manifest.json', title: 'Grade submission',
      enableWorkspace: false, readOnly: true, maxScore: 100, passingScore: 0,
    });

    const report = { passed: 2, failed: 0 };
    act(() => {
      (props.onPreviewRun as (value: unknown) => void)({ report, score: { score: 95 } });
    });
    expect(screen.getByTestId('computed-score')).toHaveTextContent('Computed score: 95 / 100');
    expect(mocks.formatFeedback).toHaveBeenCalledWith(report, 95);
    expect(onComputedScore).toHaveBeenCalledWith({ score: 95, autoFeedback: '2/2 private and public tests passed.' });
  });

  it('restores a submitted workspace, omits private files, and supports an anonymous score listener', () => {
    render(
      <AssessmentGrader
        assignment={assignment('rust')}
        submittedFiles={[
          { path: 'main.cpp', content: '// solution' },
          { path: 'notes.txt', content: 'student notes' },
        ]}
        maxScore={50}
        manifestUrl="/rust-manifest.json"
        submissionId="submission-1"
      />,
    );

    expect(screen.queryByTestId('unchanged-starter-code')).not.toBeInTheDocument();
    expect(mocks.createWorkspace).toHaveBeenCalledWith('rust', {
      'main.cpp': { encoding: 'text', content: '// solution' },
      'notes.txt': { encoding: 'text', content: 'student notes' },
    });
    const props = mocks.editor.mock.calls.at(-1)![0] as Record<string, unknown>;
    expect(props.workspaceStorageKey).toBeUndefined();
    act(() => {
      (props.onPreviewRun as (value: unknown) => void)({ report: { passed: 0, failed: 1 }, score: { score: 0 } });
    });
    expect(screen.getByTestId('computed-score')).toHaveTextContent('Computed score: 0 / 50');
  });

  it('does not label an intentionally empty submitted file as unchanged starter code', () => {
    render(<AssessmentGrader assignment={assignment()} submittedFiles={[{ path: 'main.cpp', content: '' }]}
      maxScore={100} manifestUrl="/manifest.json" />);
    expect(screen.queryByTestId('unchanged-starter-code')).not.toBeInTheDocument();
    expect(mocks.createWorkspace).toHaveBeenCalledWith('cpp', {
      'main.cpp': { encoding: 'text', content: '' },
    });
  });
});
