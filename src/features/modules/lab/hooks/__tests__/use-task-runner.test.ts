import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { EmulatorProvider } from '@/providers/emulator-context';
import { useTaskRunner } from '../use-task-runner';
import type { Task } from '../../../types';

import { getLastMockWorker } from '@/test/setup';

function wrap() {
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(EmulatorProvider, null, children);
}

function makeTask(o: Partial<Task> = {}): Task {
  return { id: 't1', title: '', description: '', topic_id: '', sort_order: 0, has_setup: false, setup_script: null, cleanup_script: null, verify_command: null, xp: 10, status: 'pending', created_at: '', ...o } as Task;
}

describe('useTaskRunner', () => {
  beforeEach(() => vi.clearAllMocks());

  it('runSetup sends script via serial1', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runSetup(makeTask({ has_setup: true, setup_script: 'mkdir /tmp/lab' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'mkdir /tmp/lab\n' });
  });

  it('runSetup does not double-append newline', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runSetup(makeTask({ has_setup: true, setup_script: 'echo\n' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'echo\n' });
  });

  it('runSetup no-ops when has_setup is false', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runSetup(makeTask({ has_setup: false, setup_script: 'x' })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });

  it('runCleanup sends script via serial1', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runCleanup(makeTask({ cleanup_script: 'rm -rf /tmp/lab' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'rm -rf /tmp/lab\n' });
  });

  it('runCleanup no-ops when script is null', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runCleanup(makeTask({ cleanup_script: null })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });

  it('runTest sends verify_command via serial1', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runTest(makeTask({ verify_command: 'test -d /tmp' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'test -d /tmp\n' });
  });

  it('runTest no-ops when verify_command is null', () => {
    const { result } = renderHook(() => useTaskRunner(), { wrapper: wrap() });
    const w = getLastMockWorker();
    act(() => result.current.runTest(makeTask({ verify_command: null })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });
});
