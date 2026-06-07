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
  const [manager] = useState<LinuxEmulatorManager>(() => new LinuxEmulatorManager('/worker.js'));
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  // When true, stale stats from the worker are ignored (prevents UI flicker on stop)
  const stoppedRef = useRef(false);

  useEffect(() => {
    const handleStats = (newStats: Stats) => {
      if (stoppedRef.current) return;
      setStats(newStats);
    };

    manager.on('stats', handleStats);

    return () => {
      manager.off('stats', handleStats);
      manager.terminate();
    };
  }, [manager]);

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