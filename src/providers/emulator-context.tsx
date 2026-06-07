/**
 * React context that owns the singleton LinuxEmulatorManager instance.
 * Exposes `isRunning`, `stats`, `start`, `stop`, and the raw `manager`
 * so any component in the tree can interact with the emulator.
 */
import React, { createContext, useContext, useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { LinuxEmulatorManager, type Stats } from '@/lib/emulator-manager';

interface EmulatorContextValue {
  manager: LinuxEmulatorManager | null;
  isRunning: boolean;
  stats: Stats | null;
  start: () => void;
  stop: () => void;
}

const EmulatorContext = createContext<EmulatorContextValue | null>(null);

export function EmulatorProvider({ children }: { children: React.ReactNode }) {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  // When true, stale stats from the worker are ignored (prevents UI flicker on stop)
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

  const start = useCallback(() => {
    stoppedRef.current = false;
    manager?.start();
    setIsRunning(true);
  }, [manager]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    manager?.stop();
    setIsRunning(false);
    setStats(null);
  }, [manager]);

  const value = useMemo(() => ({ manager, isRunning, stats, start, stop }), [manager, isRunning, stats, start, stop]);

  return (
    <EmulatorContext.Provider value={value}>
      {children}
    </EmulatorContext.Provider>
  );
}

export function useEmulator() {
  const context = useContext(EmulatorContext);
  if (!context) {
    throw new Error('useEmulator must be used within an EmulatorProvider');
  }
  return context;
}