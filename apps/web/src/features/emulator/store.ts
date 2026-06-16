import { create } from 'zustand';

import { getEmulatorStateUrl } from '@/features/modules/api/get-emulator-state-url';
import { type DownloadProgress, fetchAndCacheEmulatorState } from '@/lib/cache/emulator-cache';

import { LinuxEmulatorManager, type Stats } from './manager';

interface EmulatorState {
  manager: LinuxEmulatorManager | null;
  isRunning: boolean;
  isStarting: boolean;
  downloadProgress: DownloadProgress | null;
  stats: Stats | null;
  start: () => Promise<void>;
  stop: () => void;
}

// Instantiate globally to maintain singleton pattern
const manager = new LinuxEmulatorManager('/worker.js');

export const useEmulatorStore = create<EmulatorState>((set, get) => {
  manager.on('stats', (stats) => set({ stats }));

  return {
    manager,
    isRunning: false,
    isStarting: false,
    downloadProgress: null,
    stats: null,
    start: async () => {
      const { manager } = get();
      if (!manager) return;
      try {
        set({ isStarting: true, downloadProgress: null });
        const url = getEmulatorStateUrl();
        const buffer = await fetchAndCacheEmulatorState(url, (progress) => {
          set({ downloadProgress: progress });
        });
        manager.start(buffer);
        set({ isStarting: false, isRunning: true });
      } catch (err) {
        console.error('Failed to start emulator with state:', err);
        set({ isStarting: false, downloadProgress: null });
      }
    },
    stop: () => {
      const { manager } = get();
      if (manager) manager.stop();
      set({ isRunning: false, stats: null });
    },
  };
});
