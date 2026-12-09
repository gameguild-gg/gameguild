// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ get: vi.fn(), operate: vi.fn() }));
vi.mock('./registry.server', () => ({ getGradingScenarioAdapter: mocks.get }));
import { operateGradingScenario } from './service.server';

describe('registered scenario operations', () => {
  beforeEach(() => { vi.resetAllMocks(); });
  it('dispatches only a registered scenario and advertised operation', async () => {
    mocks.get.mockReturnValue({ summary: () => ({ scenarios: [{ key: 'fixture' }], operations: [{ key: 'revoke' }] }), operate: mocks.operate });
    mocks.operate.mockResolvedValue('result');
    expect(await operateGradingScenario('adapter', 'fixture', 'revoke', 'http://localhost:3000')).toBe('result');
    expect(mocks.operate).toHaveBeenCalledWith('fixture', 'revoke', 'http://localhost:3000');
  });
  it('rejects absent handlers, unadvertised operations and foreign scenarios without side effects', () => {
    for (const adapter of [
      { summary: () => ({ scenarios: [{ key: 'fixture' }] }), operate: mocks.operate },
      { summary: () => ({ scenarios: [{ key: 'fixture' }], operations: [{ key: 'another' }] }), operate: mocks.operate },
      { summary: () => ({ scenarios: [{ key: 'foreign' }], operations: [{ key: 'revoke' }] }), operate: mocks.operate },
      { summary: () => ({ scenarios: [{ key: 'fixture' }], operations: [{ key: 'revoke' }] }) },
    ]) {
      mocks.get.mockReturnValue(adapter);
      expect(() => operateGradingScenario('adapter', 'fixture', 'revoke', 'http://localhost:3000')).toThrow(/Unknown/);
    }
    expect(mocks.operate).not.toHaveBeenCalled();
  });
});
