/**
 * React context that owns the singleton LinuxEmulatorManager instance.
 * Exposes `isRunning`, `stats`, `start`, `stop`, and the raw `manager`
 * so any component in the tree can interact with the emulator.
 */
import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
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
  const managerRef = useRef<LinuxEmulatorManager | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  // When true, stale stats from the worker are ignored (prevents UI flicker on stop)
  const stoppedRef = useRef(false);

  useEffect(() => {
    const manager = new LinuxEmulatorManager('/worker.js');
    managerRef.current = manager;

    const handleStats = (newStats: Stats) => {
      if (stoppedRef.current) return;
      setStats(newStats);
    };

    manager.on('stats', handleStats);

    return () => {
      manager.off('stats', handleStats);
      manager.terminate();
      managerRef.current = null;
    };
  }, []);

  const start = () => {
    stoppedRef.current = false;
    managerRef.current?.start();
    setIsRunning(true);
  };

  const stop = () => {
    stoppedRef.current = true;
    managerRef.current?.stop();
    setIsRunning(false);
    setStats(null);
  };

  return (
    <EmulatorContext.Provider value={{ manager: managerRef.current, isRunning, stats, start, stop }}>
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