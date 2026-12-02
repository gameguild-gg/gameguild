import { createEmception, startCanvasArtifact, type BrowserEmceptionAPI, type CanvasArtifact, type CanvasSession } from '@gameguild/emception-browser';
import { ToolchainPreset } from 'emception';
import type { CanvasArtifactMetadata, ResourceIsolationProbe, TransferCanvasArtifact } from './resource-isolation-contract.ts';
import { observeCanvasMemory } from './resource-memory-observer.ts';

// Same synthetic pixel/input calibration as the consumer, without product imports.
export const RESOURCE_ISOLATION_SOURCE = `#define SDL_MAIN_USE_CALLBACKS
#include <SDL3/SDL.h>
#include <SDL3/SDL_main.h>
#include <stdio.h>
static SDL_Window *window;
static SDL_Renderer *renderer;
static int frame = 0;
static bool selected = false;
SDL_AppResult SDL_AppInit(void **state, int argc, char **argv) {
  if (!SDL_Init(SDL_INIT_VIDEO)) return SDL_APP_FAILURE;
  if (!SDL_CreateWindowAndRenderer("Canvas probe", 320, 180, SDL_WINDOW_RESIZABLE, &window, &renderer)) return SDL_APP_FAILURE;
  return SDL_APP_CONTINUE;
}
SDL_AppResult SDL_AppIterate(void *state) {
  SDL_Event event;
  while (SDL_PollEvent(&event)) {
    if (event.type == SDL_EVENT_KEY_DOWN && event.key.key == SDLK_SPACE) {
      selected = !selected;
      puts("space received");
    }
  }
  SDL_SetRenderDrawColor(renderer, selected ? 170 : 20, selected ? 45 : 48, selected ? 65 : 80, 255);
  SDL_RenderClear(renderer);
  SDL_SetRenderDrawColor(renderer, 245, 245, 245, 255);
  SDL_FRect marker = { float((frame++ * 3) % 280), 135.0f, 20.0f, 20.0f };
  SDL_RenderFillRect(renderer, &marker);
  SDL_RenderPresent(renderer);
  return SDL_APP_CONTINUE;
}
SDL_AppResult SDL_AppEvent(void *state, SDL_Event *event) { return SDL_APP_CONTINUE; }
void SDL_AppQuit(void *state, SDL_AppResult result) {
  SDL_DestroyRenderer(renderer); SDL_DestroyWindow(window); SDL_Quit();
}
`;

async function metadata(artifact: CanvasArtifact): Promise<CanvasArtifactMetadata> {
  const digest = async (bytes: Uint8Array) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer)),
    byte => byte.toString(16).padStart(2, '0')).join('');
  return { wasmBytes: artifact.wasm.length, glueBytes: artifact.runtimeGlue.length,
    wasmHash: await digest(artifact.wasm), glueHash: await digest(artifact.runtimeGlue) };
}

function encode(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 16_384) chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 16_384)));
  return btoa(chunks.join(''));
}

function decode(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export function createResourceIsolationProbe(transferred?: TransferCanvasArtifact): ResourceIsolationProbe {
  let api: BrowserEmceptionAPI | undefined;
  let artifact: CanvasArtifact | undefined = transferred ? { ...transferred,
    wasm: decode(transferred.wasm), runtimeGlue: decode(transferred.runtimeGlue) } : undefined;
  const observer = observeCanvasMemory({
    importModule: url => import(/* @vite-ignore */ url),
    createModuleUrl: glue => URL.createObjectURL(new Blob([new Uint8Array(glue).buffer], { type: 'application/javascript' })),
    revokeModuleUrl: url => URL.revokeObjectURL(url),
  });
  let session: CanvasSession | undefined;
  let stdout = '';
  let stderr = '';
  return {
    async compile() {
      if (api || artifact) throw new Error('Compiler probe already owns a session/artifact');
      api = await createEmception({ tty: 'none', manifestUrl: '/cdn/manifest.json' });
      await api.workspace.writeFile('/home/user/main.cpp', RESOURCE_ISOLATION_SOURCE);
      const built = await api.canvas.build({ toolchain: ToolchainPreset.SDL_CPP,
        sourcePath: '/home/user/main.cpp', cwd: '/home/user',
        objectPath: '/tmp/resource-probe.o', wasmPath: '/tmp/resource-probe.wasm' });
      if (built.phase !== 'ready') throw new Error(`Isolated canvas build failed: ${built.phase}`);
      artifact = built;
      return metadata(built);
    },
    exportArtifact() {
      if (!artifact) throw new Error('No canvas artifact was built');
      return { ...artifact, wasm: encode(artifact.wasm), runtimeGlue: encode(artifact.runtimeGlue) };
    },
    releaseCompiler() {
      const owned = api;
      api = undefined;
      artifact = undefined;
      try { owned?.canvas.stop(); }
      finally { owned?.dispose(); }
    },
    async startCanvas(canvas) {
      if (api || session || !artifact) throw new Error('Canvas-only probe requires an artifact and no compiler');
      stdout = ''; stderr = '';
      const expected = await metadata(artifact);
      session = await startCanvasArtifact(artifact, { canvas,
        onStdout: text => { stdout += text; }, onStderr: text => { stderr += text; } }, observer.dependencies);
      return expected;
    },
    stopCanvas() {
      const owned = session;
      session = undefined;
      owned?.stop();
    },
    memories: observer.read,
    output: () => ({ stdout, stderr }),
    pixels(canvas) {
      return new Promise((resolve, reject) => requestAnimationFrame(() => {
        const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
        if (!gl) { reject(new Error('Canvas has no WebGL context')); return; }
        const pixels = new Uint8Array(canvas.width * canvas.height * 4);
        gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        const offset = ((canvas.height - 10) * canvas.width + 10) * 4;
        const marker: number[] = [];
        for (let x = 0; x < canvas.width; x++) {
          const index = ((canvas.height - 145) * canvas.width + x) * 4;
          if (pixels[index] > 230 && pixels[index + 1] > 230 && pixels[index + 2] > 230) marker.push(x);
        }
        resolve({ background: [...pixels.slice(offset, offset + 4)], marker });
      }));
    },
  };
}
