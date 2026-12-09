import type { Monaco } from '@monaco-editor/react';

/** Resolve the host's installed editor before the shared React loader starts. */
export async function loadCodingEditorMonaco(): Promise<Monaco> {
  return import('monaco-editor');
}
