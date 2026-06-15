import { act,renderHook } from '@testing-library/react';

import { beforeEach,describe, expect, it, vi } from 'vitest';


import { getLastMockWorker } from '@/test/setup';

import { useGrader } from '../use-grader';



describe('useGrader', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fires onResult when a grader message arrives on serial1', () => {
    const onResult = vi.fn();
    renderHook(() => useGrader(onResult));
    const worker = getLastMockWorker();

    act(() => {
      worker.simulateMessage({
        type: 'serial1_output',
        payload: '@@GRADER@@{"id":"task-1","status":"passed"}\n',
      });
    });

    expect(onResult).toHaveBeenCalledWith({ id: 'task-1', status: 'passed' });
  });

  it('does not fire onResult for non-grader serial1 output', () => {
    const onResult = vi.fn();
    renderHook(() => useGrader(onResult));
    const worker = getLastMockWorker();

    act(() => {
      worker.simulateMessage({
        type: 'serial1_output',
        payload: 'some regular output\n',
      });
    });

    expect(onResult).not.toHaveBeenCalled();
  });

  it('handles chunked grader output across multiple messages', () => {
    const onResult = vi.fn();
    renderHook(() => useGrader(onResult));
    const worker = getLastMockWorker();

    act(() => {
      worker.simulateMessage({ type: 'serial1_output', payload: '@@GRADER@@{"id":' });
    });
    expect(onResult).not.toHaveBeenCalled();

    act(() => {
      worker.simulateMessage({ type: 'serial1_output', payload: '"chunked","status":"failed"}\n' });
    });
    expect(onResult).toHaveBeenCalledWith({ id: 'chunked', status: 'failed' });
  });
});
