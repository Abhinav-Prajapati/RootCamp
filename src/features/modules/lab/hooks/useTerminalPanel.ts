/**
 * @file useTerminalPanel.ts
 * @description Encapsulates TerminalPanel local state: running status,
 * stats tracking, derived connection status, and toggle handler.
 */

import { useRef, useCallback, useState } from 'react';
import type { V86TerminalHandle } from '@/components/terminal/V86Terminal';

export function useTerminalPanel() {
  const terminalRef = useRef<V86TerminalHandle>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [termStats, setTermStats] = useState<{ speed?: string } | null>(null);

  const handleTermStats = useCallback(
    (stats: { speed?: string }) => {
      setTermStats(stats);
    },
    []
  );

  const handleTermRunning = useCallback(
    (running: boolean) => {
      setIsRunning(running);
      if (!running) setTermStats(null);
    },
    []
  );

  const toggleTerminal = () => {
    if (isRunning) terminalRef.current?.stop();
    else terminalRef.current?.start();
  };

  const connected = isRunning && Number(termStats?.speed) > 0;
  const connecting = isRunning && !connected;

  return {
    terminalRef,
    isRunning,
    termStats,
    connected,
    connecting,
    handleTermStats,
    handleTermRunning,
    toggleTerminal,
  };
}
