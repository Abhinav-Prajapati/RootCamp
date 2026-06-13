import { beforeEach,describe, expect, it, vi } from 'vitest';

import { getLastMockWorker } from '@/test/setup';

import { LinuxEmulatorManager } from '../emulator-manager';

describe('LinuxEmulatorManager', () => {
  let manager: LinuxEmulatorManager;
  let worker: ReturnType<typeof getLastMockWorker>;

  beforeEach(() => {
    vi.clearAllMocks();
    manager = new LinuxEmulatorManager('/worker.js');
    worker = getLastMockWorker();
  });

  describe('lifecycle commands', () => {
    it('start() posts a boot message to the worker', () => {
      manager.start();
      expect(worker.postMessage).toHaveBeenCalledWith({ type: 'boot' });
    });

    it('stop() posts a stop message to the worker', () => {
      manager.stop();
      expect(worker.postMessage).toHaveBeenCalledWith({ type: 'stop' });
    });

    it('terminate() stops, clears listeners, and terminates the worker', () => {
      const cb = vi.fn();
      manager.on('stats', cb);
      manager.terminate();

      expect(worker.postMessage).toHaveBeenCalledWith({ type: 'stop' });
      expect(worker.terminate).toHaveBeenCalled();

      // Listener should have been cleared — simulating a message should not call cb
      worker.simulateMessage({ type: 'stats', payload: {} });
      expect(cb).not.toHaveBeenCalled();
    });
  });

  describe('serial I/O', () => {
    it('sendSerial0() posts serial0_input with data', () => {
      manager.sendSerial0('ls\n');
      expect(worker.postMessage).toHaveBeenCalledWith({
        type: 'serial0_input',
        payload: 'ls\n',
      });
    });

    it('sendSerial1() posts serial1_input with data', () => {
      manager.sendSerial1('echo test\n');
      expect(worker.postMessage).toHaveBeenCalledWith({
        type: 'serial1_input',
        payload: 'echo test\n',
      });
    });
  });

  describe('state management', () => {
    it('saveState() posts save_state message', () => {
      manager.saveState();
      expect(worker.postMessage).toHaveBeenCalledWith({ type: 'save_state' });
    });

    it('loadState() posts load_state with the buffer', () => {
      const buf = new ArrayBuffer(8);
      manager.loadState(buf);
      expect(worker.postMessage).toHaveBeenCalledWith({
        type: 'load_state',
        payload: buf,
      });
    });
  });

  describe('event system', () => {
    it('on() registers a listener that receives worker messages', () => {
      const cb = vi.fn();
      manager.on('serial0_output', cb);

      worker.simulateMessage({ type: 'serial0_output', payload: 'hello' });
      expect(cb).toHaveBeenCalledWith('hello');
    });

    it('off() removes a specific listener', () => {
      const cb = vi.fn();
      manager.on('stats', cb);
      manager.off('stats', cb);

      worker.simulateMessage({ type: 'stats', payload: { speed: '1.0' } });
      expect(cb).not.toHaveBeenCalled();
    });

    it('multiple listeners on the same event all fire', () => {
      const cb1 = vi.fn();
      const cb2 = vi.fn();
      manager.on('serial1_output', cb1);
      manager.on('serial1_output', cb2);

      worker.simulateMessage({ type: 'serial1_output', payload: 'data' });
      expect(cb1).toHaveBeenCalledWith('data');
      expect(cb2).toHaveBeenCalledWith('data');
    });

    it('removeAllListeners() clears every event', () => {
      const cb1 = vi.fn();
      const cb2 = vi.fn();
      manager.on('serial0_output', cb1);
      manager.on('stats', cb2);
      manager.removeAllListeners();

      worker.simulateMessage({ type: 'serial0_output', payload: 'x' });
      worker.simulateMessage({ type: 'stats', payload: {} });
      expect(cb1).not.toHaveBeenCalled();
      expect(cb2).not.toHaveBeenCalled();
    });

    it('ignores messages for unregistered event types', () => {
      // Should not throw
      worker.simulateMessage({ type: 'error', payload: 'some error' });
    });
  });
});
