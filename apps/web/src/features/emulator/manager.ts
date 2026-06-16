/**
 * Typed wrapper around the V86 Web Worker. Provides an event-based API
 * (on/off) for serial I/O and stats, plus methods to boot, stop,
 * save/load state, and send serial data.
 */
export type EmulatorEvent = 'serial0_output' | 'serial1_output' | 'stats' | 'state_saved' | 'error';

export interface Stats {
  running_time: string;
  speed: string;
  avg_speed: string;
}

export class LinuxEmulatorManager {
  private worker: Worker;
  private listeners: Map<EmulatorEvent, Set<(data: any) => void>>;

  constructor(workerPath = '/worker.js') {
    this.worker = new Worker(workerPath);
    this.listeners = new Map();

    this.worker.onmessage = (e) => {
      const { type, payload } = e.data;
      if (this.listeners.has(type)) {
        this.listeners.get(type)?.forEach(cb => cb(payload));
      }
    };

    this.worker.onerror = (error) => {
      console.error('Worker error:', error);
    };
  }

  on(event: EmulatorEvent, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);
  }

  off(event: EmulatorEvent, callback: (data: any) => void) {
    this.listeners.get(event)?.delete(callback);
  }

  removeAllListeners() {
    this.listeners.clear();
  }

  start(stateBuffer?: ArrayBuffer) {
    if (stateBuffer) {
      this.worker.postMessage(
        { type: 'boot', payload: stateBuffer },
        [stateBuffer],
      );
    } else {
      this.worker.postMessage({ type: 'boot', payload: null });
    }
  }

  stop() {
    this.worker.postMessage({ type: 'stop' });
  }

  saveState() {
    this.worker.postMessage({ type: 'save_state' });
  }

  loadState(buffer: ArrayBuffer) {
    this.worker.postMessage({ type: 'load_state', payload: buffer });
  }

  sendSerial0(data: string) {
    this.worker.postMessage({ type: 'serial0_input', payload: data });
  }

  sendSerial1(data: string) {
    this.worker.postMessage({ type: 'serial1_input', payload: data });
  }

  terminate() {
    this.stop();
    this.removeAllListeners();
    this.worker.terminate();
  }
}