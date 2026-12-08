import type { CodeManifest, CodePersonaKey } from './contracts';

export interface CodeScenarioStore {
  read(): Promise<CodeManifest | null>;
  write(manifest: CodeManifest): Promise<void>;
  remove(): Promise<void>;
  locked<T>(work: () => Promise<T>): Promise<T>;
}
export interface CodeScenarioApi {
  request(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<unknown>;
}
export interface CodeScenarioDependencies {
  store: CodeScenarioStore;
  connect: (manifest: CodeManifest, key: CodePersonaKey, create: boolean) => Promise<CodeScenarioApi>;
  connectAccessTenant: (manifest: CodeManifest, key: 'instructor' | 'learnerA') => Promise<CodeScenarioApi>;
  setStaffReview: (manifest: CodeManifest, enabled: boolean) => Promise<void>;
  checkAssets: (webBaseUrl: string) => Promise<void>;
}
