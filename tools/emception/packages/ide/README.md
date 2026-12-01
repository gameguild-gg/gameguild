# @gameguild/emception-ide

A vanilla React 19 IDE component with editor, file explorer, tabs, terminal,
canvas, workspace persistence, and a custom-element wrapper.

The package is product-agnostic. It contains no host-application integration
and does not patch or instantiate generated WebAssembly glue. Compilation,
testing, workspace I/O, and canvas execution go through the public
`@gameguild/emception-browser` API.

## Install

```bash
npm install @gameguild/emception-ide @gameguild/emception-browser react react-dom
```

The package declares Monaco, resizable panels, and terminal packages through
its peer dependency contract.

## React

```tsx
import { Ide } from '@gameguild/emception-ide';

export default function Playground() {
  return (
    <Ide
      title="C++ Playground"
      workspaceName="my-project"
      enableCanvas
    />
  );
}
```

Omit `manifestUrl` to inherit the Browser package's version-matched toolchain.
Set it only when serving the same canonical artifacts from your own origin.

## Inject a shared Browser API

```tsx
import { createEmception } from '@gameguild/emception-browser';
import { Ide } from '@gameguild/emception-ide';

const emception = await createEmception({ tty: 'none' });

<Ide api={emception} enableTerminal={false} />;
```

The caller owns disposal of an injected API. When no API is provided, the IDE
creates and disposes its own `BrowserEmceptionAPI` instance.

The IDE reads foreground input from the same TTY bridge as its worker boot.
Each run owns a fresh line reader: shell text and unused prior-run bytes do
not become the next answer. Empty/whitespace-only lines are valid input, EOF
ends pending reads, and Stop/unmount release IDE-owned terminal input without
disposing an injected API. Existing workspace storage keys and draft format
are preserved; drafts are restored before the first persistence write.

After building the public packages, the standalone local browser proof runs
the actual IDE, Monaco, shell and pinned native compiler:

```bash
pnpm --filter @gameguild/emception-ide test:input:browser
```

It covers shell/program handoff, empty and repeated input, Stop/recovery,
unmount, draft restoration and caller-owned API reuse. It creates only an
ephemeral local asset server and browser; it does not start a product stack
or qualify graphical memory stability, every language or every IDE workflow.

## Custom element

```html
<script type="module">
  import { registerEmceptionIde } from '@gameguild/emception-ide';
  registerEmceptionIde();
</script>

<emception-ide workspace-name="my-project" enable-canvas></emception-ide>
```

## Main props

| Prop | Purpose |
| --- | --- |
| `api` | inject an existing `BrowserEmceptionAPI` |
| `manifestUrl` | opt into a self-hosted canonical release |
| `workspaceConfig` / `workspaceUrl` | provide the vanilla workspace |
| `workspaceName` | isolate browser storage as `emception:ws:<name>` |
| `enableFileExplorer`, `enableTerminal`, `enableCanvas` | select IDE panels |
| `readOnly`, `showHiddenFiles`, `showSolutionFiles` | control editing and visibility |
| `onStdout`, `onStderr`, `stdin` | declared contracts; not yet wired by the standalone component |

`enableTabs`, `enableDocking`, `theme` and `onFullscreenChange` also remain
declared but are not yet consumed by the standalone component. The input
lifecycle repair does not implement these options or terminal-free IDE mode.

## Exports

```ts
import {
  Ide,
  registerEmceptionIde,
  EmceptionIdeElement,
  ELEMENT_NAME,
} from '@gameguild/emception-ide';
import type {
  IdeProps,
  InjectedEmceptionAPI,
  WorkspaceConfig,
} from '@gameguild/emception-ide';
```

Workspace presets are convenience data; all execution is delegated to the
Browser API. Host-specific grading, permissions, private tests, and product UI
belong in a separate consumer package.
