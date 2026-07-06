import { act,renderHook } from '@testing-library/react';

import { beforeEach,describe, expect, it, vi } from 'vitest';


import { getLastMockWorker } from '@/test/setup';

import type { Task } from '../../modules/types';
import { useTaskRunner } from '../use-task-runner';



function makeTask(o: Partial<Task> = {}): Task {
  return { id: 't1', title: '', description: '', topicId: '', sort_order: 0, hasSetup: false, setupScript: null, cleanupScript: null, verifyCommand: null, solution: null, hints: [], xp: 10, status: 'pending', createdAt: '', ...o } as Task;
}

describe('useTaskRunner', () => {
  beforeEach(() => vi.clearAllMocks());

  it('runSetup sends script via serial1', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runSetup(makeTask({ hasSetup: true, setupScript: 'mkdir /tmp/lab' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'mkdir /tmp/lab\n' });
  });

  it('runSetup does not double-append newline', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runSetup(makeTask({ hasSetup: true, setupScript: 'echo\n' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'echo\n' });
  });

  it('runSetup no-ops when hasSetup is false', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runSetup(makeTask({ hasSetup: false, setupScript: 'x' })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });

  it('runCleanup sends script via serial1', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runCleanup(makeTask({ cleanupScript: 'rm -rf /tmp/lab' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'rm -rf /tmp/lab\n' });
  });

  it('runCleanup no-ops when script is null', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runCleanup(makeTask({ cleanupScript: null })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });

  it('runTest sends verifyCommand via serial1', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runTest(makeTask({ verifyCommand: 'test -d /tmp' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'test -d /tmp\n' });
  });

  it('runTest no-ops when verifyCommand is null', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runTest(makeTask({ verifyCommand: null })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });

  it('runSolution sends solution script via serial1', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runSolution(makeTask({ solution: 'echo solution' })));
    expect(w.postMessage).toHaveBeenCalledWith({ type: 'serial1_input', payload: 'echo solution\n' });
  });

  it('runSolution no-ops when solution is null', () => {
    const { result } = renderHook(() => useTaskRunner());
    const w = getLastMockWorker();
    act(() => result.current.runSolution(makeTask({ solution: null })));
    expect(w.postMessage).not.toHaveBeenCalled();
  });
});
