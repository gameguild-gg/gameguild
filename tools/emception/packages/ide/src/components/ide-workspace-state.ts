import type { OpenTab, WorkspaceFile, workspaceConfigToState } from './ide-types.js';
import { mergeRestoredWorkspaceFiles } from './ide-types.js';

export interface IdeWorkspaceState {
  files: Record<string, WorkspaceFile>;
  selectedPath: string;
  expandedDirs: Set<string>;
  openTabs: OpenTab[];
  activeTabId: string;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function workspaceFile(value: unknown): value is WorkspaceFile {
  return record(value) && typeof value.path === 'string' && typeof value.content === 'string'
    && (value.type === 'text' || value.type === 'image')
    && (value.readonly === undefined || typeof value.readonly === 'boolean');
}

function workspaceFiles(value: unknown): value is Record<string, WorkspaceFile> {
  return record(value) && Object.keys(value).length > 0 && Object.values(value).every(workspaceFile);
}

function openTab(value: unknown): value is OpenTab {
  return record(value) && (value.group === 'main' || value.group === 'right' || value.group === 'bottom')
    && ((value.id === 'canvas' && value.type === 'canvas')
      || (typeof value.id === 'string' && typeof value.path === 'string' && (value.type === 'text' || value.type === 'image')));
}

export function restoreIdeWorkspace(initial: ReturnType<typeof workspaceConfigToState>, stored: string | null): IdeWorkspaceState {
  const fallback: IdeWorkspaceState = { ...initial,
    selectedPath: initial.activeTabId.startsWith('tab:') ? initial.activeTabId.slice(4) : '' };
  if (!stored) return fallback;
  let parsed: unknown;
  try { parsed = JSON.parse(stored); }
  catch { return fallback; }
  if (!record(parsed)) return fallback;
  const files = parsed.files;
  return {
    files: workspaceFiles(files)
      ? mergeRestoredWorkspaceFiles(initial.files, files) : initial.files,
    selectedPath: typeof parsed.selectedPath === 'string' && parsed.selectedPath ? parsed.selectedPath : fallback.selectedPath,
    expandedDirs: Array.isArray(parsed.expandedDirs) && parsed.expandedDirs.every((path): path is string => typeof path === 'string')
      ? new Set(parsed.expandedDirs) : initial.expandedDirs,
    openTabs: Array.isArray(parsed.openTabs) && parsed.openTabs.length > 0 && parsed.openTabs.every(openTab)
      ? parsed.openTabs : initial.openTabs,
    activeTabId: typeof parsed.activeTabId === 'string' && parsed.activeTabId ? parsed.activeTabId : initial.activeTabId,
  };
}
