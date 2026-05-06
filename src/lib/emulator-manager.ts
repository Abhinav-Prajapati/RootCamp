export type EmulatorEvent = 'serial0_output' | 'serial1_output' | 'stats' | 'state_saved' | 'error';

export interface Stats {
  running_time: number;
  speed: string;
  avg_speed: string;
}

export class LinuxEmulatorManager {
  private worker: Worker;
  private listeners: Map<EmulatorEvent, ((data: any) => void)[]>;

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
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: EmulatorEvent, callback: (data: any) => void) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) callbacks.splice(index, 1);
    }
  }

  start() {
    this.worker.postMessage({ type: 'boot' });
  }

  stop() {
    this.worker.postMessage({ type: 'stop' });
  }

  saveState() {
    this.worker.postMessage({ type: 'save_state' });
  }

  loadState(buffer: ArrayBuffer) {
    // Send the ArrayBuffer to the worker to be restored
    this.worker.postMessage({ type: 'load_state', payload: buffer });
  }

  sendSerial0(data: string) {
    this.worker.postMessage({ type: 'serial0_input', payload: data });
  }

  sendSerial1(data: string) {
    this.worker.postMessage({ type: 'serial1_input', payload: data });
  }

  terminate() {
    this.worker.terminate();
  }
}
