/**
 * @file TerminalPanel.tsx
 * @description Minimal embedded terminal view — no frame wrapper.
 * Designed to be slotted directly into the ContentArea.
 * All chrome (header, connect/disconnect) is handled by ContentArea.
 */

import { useRef, useCallback } from 'react';
import { V86Terminal, type V86TerminalHandle } from '@/components/terminal/V86Terminal';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { useLabUIStore } from '../store/lab-ui-store';

interface TerminalPanelProps {
  manager: LinuxEmulatorManager | null;
}

export interface TerminalPanelHandle {
  start: () => void;
  stop: () => void;
}

import { forwardRef, useImperativeHandle } from 'react';

export const TerminalPanel = forwardRef<TerminalPanelHandle, TerminalPanelProps>(
  function TerminalPanel({ manager }, ref) {
    const terminalRef = useRef<V86TerminalHandle>(null);

    const setIsRunning = useLabUIStore(s => s.setIsRunning);
    const setTermStats = useLabUIStore(s => s.setTermStats);

    const handleTermStats = useCallback(
      (stats: { speed?: string }) => setTermStats(stats),
      [setTermStats]
    );
    const handleTermRunning = useCallback(
      (running: boolean) => setIsRunning(running),
      [setIsRunning]
    );

    // Expose start/stop to parent via ref
    useImperativeHandle(ref, () => ({
      start() {
        terminalRef.current?.start();
      },
      stop() {
        terminalRef.current?.stop();
      },
    }));

    return (
      <div className="w-full h-full">
        <V86Terminal
          ref={terminalRef}
          manager={manager}
          port={0}
          onStats={handleTermStats}
          onRunningChange={handleTermRunning}
          className="w-full h-full"
        />
      </div>
    );
  }
);