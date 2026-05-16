// src/components/terminal/V86Terminal.tsx
// Pure headless xterm canvas — no UI chrome.
// Consumers get stats + running state via callbacks and build their own header.

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, type Stats } from '@/lib/emulator-manager';

export interface V86TerminalHandle {
  start: () => void;
  stop: () => void;
}

interface V86TerminalProps {
  manager: LinuxEmulatorManager | null;
  port?: 0 | 1;
  /** Called every time the VM emits a stats tick */
  onStats?: (stats: Stats) => void;
  /** Called when running state changes */
  onRunningChange?: (running: boolean) => void;
  /** Tailwind / inline className forwarded to the outer wrapper */
  className?: string;
}

const V86Terminal = forwardRef<V86TerminalHandle, V86TerminalProps>(
  ({ manager, port = 0, onStats, onRunningChange, className = '' }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const termRef = useRef<Terminal | null>(null);
    const wakeupPending = useRef(false);
    const isRunningRef = useRef(false);

    // Expose start / stop imperatively so parent can wire buttons
    useImperativeHandle(ref, () => ({
      start() {
        if (!manager) return;
        manager.start();
        isRunningRef.current = true;
        onRunningChange?.(true);
        if (termRef.current) {
          termRef.current.clear();
          termRef.current.writeln('\x1b[32m[System]\x1b[0m Resuming system state...');
        }
        wakeupPending.current = true;
      },
      stop() {
        if (!manager) return;
        manager.stop();
        isRunningRef.current = false;
        onRunningChange?.(false);
        if (termRef.current) {
          termRef.current.writeln('');
          termRef.current.writeln('\x1b[31m[EXITED]\x1b[0m');
        }
      },
    }));

    // xterm init
    useEffect(() => {
      if (!containerRef.current || !manager) return;

      const term = new Terminal({
        convertEol: true,
        theme: {
          background: 'transparent',
          foreground: '#b8c4d0',
          cursor: '#06b6d4',
          cursorAccent: '#000000',
          selectionBackground: 'rgba(6, 182, 212, 0.15)',
          selectionForeground: '#e2e8f0',
          black: '#0a1020', red: '#ef4444', green: '#22c55e',
          yellow: '#eab308', blue: '#3b82f6', magenta: '#d946ef',
          cyan: '#06b6d4', white: '#e2e8f0',
          brightBlack: '#1e3a5f', brightRed: '#f87171', brightGreen: '#4ade80',
          brightYellow: '#facc15', brightBlue: '#60a5fa', brightMagenta: '#e879f9',
          brightCyan: '#22d3ee', brightWhite: '#f8fafc',
        },
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 13,
        lineHeight: 1.45,
        cursorBlink: true,
        scrollback: 1000,
      });

      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.open(containerRef.current);
      fitAddon.fit();

      term.writeln('\x1b[36m[system]\x1b[0m Initializing system state...');
      termRef.current = term;

      // Auto-resize when container changes size
      const ro = new ResizeObserver(() => {
        setTimeout(() => {
          if (containerRef.current?.clientHeight && containerRef.current?.clientWidth) {
            try { fitAddon.fit(); } catch { /* ignore unmount race */ }
          }
        }, 10);
      });
      ro.observe(containerRef.current);

      // I/O wiring
      const handleData = (data: string) => {
        port === 0 ? manager.sendSerial0(data) : manager.sendSerial1(data);
      };
      const handleOutput = (char: string) => term.write(char);

      term.onData(handleData);
      const eventName = port === 0 ? 'serial0_output' : 'serial1_output';
      manager.on(eventName, handleOutput);

      return () => {
        ro.disconnect();
        manager.off(eventName, handleOutput);
        term.dispose();
      };
    }, [manager, port]);

    // Stats + wakeup ping
    useEffect(() => {
      if (!manager) return;

      const handleStats = (data: Stats) => {
        onStats?.(data);
        if (wakeupPending.current && Number(data.speed) > 0) {
          port === 0 ? manager.sendSerial0('\r') : manager.sendSerial1('\r');
          wakeupPending.current = false;
        }
      };

      manager.on('stats', handleStats);
      return () => manager.off('stats', handleStats);
    }, [manager, port, onStats]);

    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <div ref={containerRef} className="w-full h-full" />
      </div>
    );
  }
);

V86Terminal.displayName = 'V86Terminal';

export { V86Terminal };