import React, { createContext, use, useCallback, useEffect, useMemo, useRef, useReducer } from 'react';

import { getEmulatorStateUrl } from '@/features/modules/api/get-emulator-state-url';
import { type DownloadProgress, fetchAndCacheEmulatorState } from '@/lib/cache/emulator-cache';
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

interface EmulatorState {
  manager: LinuxEmulatorManager | null;
  isRunning: boolean;
  isStarting: boolean;
  downloadProgress: DownloadProgress | null;
  stats: Stats | null;
}

type EmulatorAction =
  | { type: 'SET_MANAGER'; payload: LinuxEmulatorManager | null }
  | { type: 'STARTING' }
  | { type: 'STARTED' }
  | { type: 'START_FAILED' }
  | { type: 'STOPPED' }
  | { type: 'SET_PROGRESS'; payload: DownloadProgress | null }
  | { type: 'SET_STATS'; payload: Stats | null };

function emulatorReducer(state: EmulatorState, action: EmulatorAction): EmulatorState {
  switch (action.type) {
    case 'SET_MANAGER':
      return { ...state, manager: action.payload };
    case 'STARTING':
      return { ...state, isStarting: true };
    case 'STARTED':
      return { ...state, isStarting: false, isRunning: true, downloadProgress: null };
    case 'START_FAILED':
      return { ...state, isStarting: false, downloadProgress: null };
    case 'STOPPED':
      return { ...state, isRunning: false, stats: null };
    case 'SET_PROGRESS':
      return { ...state, downloadProgress: action.payload };
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    default:
      return state;
  }
}

export function EmulatorProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(emulatorReducer, {
    manager: null,
    isRunning: false,
    isStarting: false,
    downloadProgress: null,
    stats: null,
  });

  const stoppedRef = useRef(false);

  useEffect(() => {
    const newManager = new LinuxEmulatorManager('/worker.js');
    dispatch({ type: 'SET_MANAGER', payload: newManager });

    const handleStats = (newStats: Stats) => {
      if (stoppedRef.current) return;
      dispatch({ type: 'SET_STATS', payload: newStats });
    };

    newManager.on('stats', handleStats);

    return () => {
      newManager.off('stats', handleStats);
      newManager.terminate(); 
      dispatch({ type: 'SET_MANAGER', payload: null });
    };
  }, []);

  const start = useCallback(async () => {
    if (!state.manager) return;
    try {
      dispatch({ type: 'STARTING' });
      stoppedRef.current = false;
      
      const url = getEmulatorStateUrl();
      const buffer = await fetchAndCacheEmulatorState(url, (progress) => {
        dispatch({ type: 'SET_PROGRESS', payload: progress });
      });
      
      state.manager.start(buffer);
      dispatch({ type: 'STARTED' });
    } catch (err) {
      console.error('Failed to start emulator with state:', err);
      dispatch({ type: 'START_FAILED' });
    }
  }, [state.manager]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    state.manager?.stop();
    dispatch({ type: 'STOPPED' });
  }, [state.manager]);

  const value = useMemo(
    () => ({ 
      manager: state.manager, 
      isRunning: state.isRunning, 
      isStarting: state.isStarting, 
      downloadProgress: state.downloadProgress, 
      stats: state.stats, 
      start, 
      stop 
    }),
    [state.manager, state.isRunning, state.isStarting, state.downloadProgress, state.stats, start, stop],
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