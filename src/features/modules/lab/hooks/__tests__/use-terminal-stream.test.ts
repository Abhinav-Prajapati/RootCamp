import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { EmulatorProvider } from '@/providers/emulator-context';
import { useTerminalStream } from '../use-terminal-stream';

import { getLastMockWorker } from '@/test/setup';

function createWrapper() {
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(EmulatorProvider, null, children);
}

describe('useTerminalStream', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('write() calls sendSerial0 for serial0 stream', () => {
    const { result } = renderHook(() => useTerminalStream('serial0'), {
      wrapper: createWrapper(),
    });
    const worker = getLastMockWorker();

    act(() => result.current.write('hello'));
    expect(worker.postMessage).toHaveBeenCalledWith({
      type: 'serial0_input',
      payload: 'hello',
    });
  });

  it('write() calls sendSerial1 for serial1 stream', () => {
    const { result } = renderHook(() => useTerminalStream('serial1'), {
      wrapper: createWrapper(),
    });
    const worker = getLastMockWorker();

    act(() => result.current.write('echo test'));
    expect(worker.postMessage).toHaveBeenCalledWith({
      type: 'serial1_input',
      payload: 'echo test',
    });
  });

  it('onData callback fires when worker emits serial output', () => {
    const onData = vi.fn();
    renderHook(() => useTerminalStream('serial0', onData), {
      wrapper: createWrapper(),
    });
    const worker = getLastMockWorker();

    act(() => worker.simulateMessage({ type: 'serial0_output', payload: 'output data' }));
    expect(onData).toHaveBeenCalledWith('output data');
  });

  it('serial1 onData only fires for serial1_output events', () => {
    const onData = vi.fn();
    renderHook(() => useTerminalStream('serial1', onData), {
      wrapper: createWrapper(),
    });
    const worker = getLastMockWorker();

    // serial0 event should NOT trigger serial1 listener
    act(() => worker.simulateMessage({ type: 'serial0_output', payload: 'wrong' }));
    expect(onData).not.toHaveBeenCalled();

    act(() => worker.simulateMessage({ type: 'serial1_output', payload: 'right' }));
    expect(onData).toHaveBeenCalledWith('right');
  });

  it('unsubscribes onData when the hook unmounts', () => {
    const onData = vi.fn();
    const { unmount } = renderHook(() => useTerminalStream('serial0', onData), {
      wrapper: createWrapper(),
    });
    const worker = getLastMockWorker();

    unmount();

    act(() => worker.simulateMessage({ type: 'serial0_output', payload: 'after unmount' }));
    expect(onData).not.toHaveBeenCalled();
  });
});
