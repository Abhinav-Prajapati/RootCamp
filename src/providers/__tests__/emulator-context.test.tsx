import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { EmulatorProvider, useEmulator } from '../emulator-context';

import { getLastMockWorker } from '@/test/setup';

function createWrapper() {
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(EmulatorProvider, null, children);
}

describe('EmulatorProvider + useEmulator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws when useEmulator is used outside the provider', () => {
    // Suppress console.error from React for the expected error
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useEmulator())).toThrow(
      'useEmulator must be used within an EmulatorProvider'
    );
    vi.restoreAllMocks();
  });

  it('provides initial state: not running, no stats, manager exists', () => {
    const { result } = renderHook(() => useEmulator(), { wrapper: createWrapper() });
    expect(result.current.isRunning).toBe(false);
    expect(result.current.stats).toBeNull();
    expect(result.current.manager).not.toBeNull();
  });

  it('start() sets isRunning to true and sends boot to worker', () => {
    const { result } = renderHook(() => useEmulator(), { wrapper: createWrapper() });
    const worker = getLastMockWorker();

    act(() => result.current.start());

    expect(result.current.isRunning).toBe(true);
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'boot' });
  });

  it('stop() sets isRunning to false, clears stats, and sends stop', () => {
    const { result } = renderHook(() => useEmulator(), { wrapper: createWrapper() });
    const worker = getLastMockWorker();

    act(() => result.current.start());
    act(() => result.current.stop());

    expect(result.current.isRunning).toBe(false);
    expect(result.current.stats).toBeNull();
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'stop' });
  });

  it('stats update when running', () => {
    const { result } = renderHook(() => useEmulator(), { wrapper: createWrapper() });
    const worker = getLastMockWorker();

    act(() => result.current.start());

    const mockStats = { running_time: '5s', speed: '12.3', avg_speed: '10.0' };
    act(() => worker.simulateMessage({ type: 'stats', payload: mockStats }));

    expect(result.current.stats).toEqual(mockStats);
  });

  it('ignores stale stats after stop (race condition guard)', () => {
    const { result } = renderHook(() => useEmulator(), { wrapper: createWrapper() });
    const worker = getLastMockWorker();

    act(() => result.current.start());
    act(() => result.current.stop());

    // Worker sends stats AFTER stop was called — should be ignored
    const staleStats = { running_time: '10s', speed: '5.0', avg_speed: '5.0' };
    act(() => worker.simulateMessage({ type: 'stats', payload: staleStats }));

    expect(result.current.stats).toBeNull();
  });

  it('accepts stats again after re-start', () => {
    const { result } = renderHook(() => useEmulator(), { wrapper: createWrapper() });
    const worker = getLastMockWorker();

    act(() => result.current.start());
    act(() => result.current.stop());
    act(() => result.current.start());

    const freshStats = { running_time: '1s', speed: '8.0', avg_speed: '8.0' };
    act(() => worker.simulateMessage({ type: 'stats', payload: freshStats }));

    expect(result.current.stats).toEqual(freshStats);
  });
});
