import React, { createContext, use, useCallback,useEffect, useMemo, useRef, useState } from 'react';

import { getEmulatorStateUrl } from '@/features/modules/api/get-emulator-state-url';
import { type DownloadProgress,fetchAndCacheEmulatorState } from '@/lib/cache/emulator-cache';
import { LinuxEmulatorManager, type Stats } from '@/lib/emulator-manager';

interface EmulatorContextValue {
  manager: LinuxEmulatorManager | null;
  isRunning: boolean;
  isStarting: boolean;
  downloadProgress: DownloadProgress | null;
  stats: Stats | null;
  start: () => Promise<void>;
  stop: () => void;
}

const EmulatorContext = createContext<EmulatorContextValue | null>(null);

export function EmulatorProvider({ children }: { children: React.ReactNode }) {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    const newManager = new LinuxEmulatorManager('/worker.js');
    setManager(newManager);

    const handleStats = (newStats: Stats) => {
      if (stoppedRef.current) return;
      setStats(newStats);
    };

    newManager.on('stats', handleStats);

    return () => {
      newManager.off('stats', handleStats);
      newManager.terminate(); 
      setManager(null); 
    };
  }, []);

  const start = useCallback(async () => {
    if (!manager) return;
    try {
      setIsStarting(true);
      stoppedRef.current = false;
      
      const url = getEmulatorStateUrl();
      const buffer = await fetchAndCacheEmulatorState(url, setDownloadProgress);
      
      manager.start(buffer);
      setIsRunning(true);
    } catch (err) {
      console.error('Failed to start emulator with state:', err);
    } finally {
      setIsStarting(false);
      setDownloadProgress(null);
    }
  }, [manager]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    manager?.stop();
    setIsRunning(false);
    setStats(null);
  }, [manager]);

  const value = useMemo(
    () => ({ manager, isRunning, isStarting, downloadProgress, stats, start, stop }),
    [manager, isRunning, isStarting, downloadProgress, stats, start, stop],
  );

  return (
    <EmulatorContext.Provider value={value}>
      {children}
    </EmulatorContext.Provider>
  );
}

export function useEmulator() {
  const context = use(EmulatorContext);
  if (!context) {
    throw new Error('useEmulator must be used within an EmulatorProvider');
  }
  return context;
}