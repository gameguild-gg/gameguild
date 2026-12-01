import assert from 'node:assert/strict';
import test from 'node:test';
import { restoreIdeWorkspace } from '../dist/components/ide-workspace-state.js';

function initialState() {
  return { files: {
    '/user/main.cpp': { path: '/user/main.cpp', type: 'text', content: '// starter' },
    '/user/logo.png': { path: '/user/logo.png', type: 'image', content: 'data:image/png;base64,original' },
  }, openTabs: [{ id: 'tab:/user/main.cpp', type: 'text', path: '/user/main.cpp', group: 'main' }],
  activeTabId: 'tab:/user/main.cpp', expandedDirs: new Set(['/user']) };
}

for (const raw of [null, '{broken', 'null', 'true', '[]', '{}']) {
  test(`IDE initial state: absent or malformed storage ${raw} keeps the descriptor`, () => {
    const initial = initialState();
    const result = restoreIdeWorkspace(initial, raw);
    assert.deepEqual(result, { ...initial, selectedPath: '/user/main.cpp' });
    assert.deepEqual(initial, initialState(), 'Parsing must not mutate the descriptor');
  });
}

test('IDE initial state: restores the existing full draft without losing static images or file policies', () => {
  const draft = { files: {
    '/user/main.cpp': { path: '/user/main.cpp', type: 'text', content: '// saved draft', readonly: true },
    '/user/helpers.h': { path: '/user/helpers.h', type: 'text', content: '#pragma once' },
  }, selectedPath: '/user/helpers.h', expandedDirs: [],
  openTabs: [{ id: 'tab:/user/helpers.h', path: '/user/helpers.h', type: 'text', group: 'right' },
    { id: 'canvas', type: 'canvas', group: 'bottom' }], activeTabId: 'canvas' };
  const result = restoreIdeWorkspace(initialState(), JSON.stringify(draft));
  assert.deepEqual(result, { ...draft, expandedDirs: new Set(),
    files: { ...draft.files, '/user/logo.png': initialState().files['/user/logo.png'] } });
});

test('IDE initial state: malformed fields cannot enter file, tab or directory state', () => {
  const initial = initialState();
  const result = restoreIdeWorkspace(initial, JSON.stringify({
    files: { '/user/main.cpp': { path: 4, type: 'text', content: '// invalid' } },
    selectedPath: 4, expandedDirs: ['valid', 4], openTabs: [{ id: 'bad', type: 'text', group: 'elsewhere' }], activeTabId: {},
  }));
  assert.deepEqual(result, { ...initial, selectedPath: '/user/main.cpp' });
});

test('IDE initial state: empty saved file/tab maps retain the descriptor as before', () => {
  const initial = initialState();
  assert.deepEqual(restoreIdeWorkspace(initial, JSON.stringify({ files: {}, openTabs: [], activeTabId: '', selectedPath: '' })),
    { ...initial, selectedPath: '/user/main.cpp' });
});

test('IDE initial state: canvas-only descriptors use an empty selected file', () => {
  const initial = { files: {}, expandedDirs: new Set(), openTabs: [{ id: 'canvas', type: 'canvas', group: 'main' }], activeTabId: 'canvas' };
  assert.equal(restoreIdeWorkspace(initial, null).selectedPath, '');
});
