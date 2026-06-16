import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

/**
 * Global mock for the Worker constructor used by LinuxEmulatorManager.
 * Each test can spy on postMessage/terminate via the instance.
 */
const mockWorkerInstances: MockWorker[] = [];

class MockWorker {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;

  postMessage = vi.fn();
  terminate = vi.fn();
  addEventListener = vi.fn();
  removeEventListener = vi.fn();
  dispatchEvent = vi.fn(() => true);

  constructor() {
    mockWorkerInstances.push(this);
  }

  simulateMessage(data: unknown) {
    this.onmessage?.({ data } as MessageEvent);
  }
}

vi.stubGlobal('Worker', MockWorker);

export function getLastMockWorker() {
  return mockWorkerInstances[mockWorkerInstances.length - 1];
}

export { MockWorker };
