/** Xterm.js terminal wired to V86 serial port with guest terminal size sync. */
import 'xterm/css/xterm.css';

import { useCallback,useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';

import { useTerminalStream } from '@/features/modules/lab/hooks/use-terminal-stream';
import { useEmulator } from '@/providers/emulator-context';

interface V86TerminalProps {
  port?: 0 | 1;
  className?: string;
}

export const V86Terminal = ({ port = 0, className = '' }: V86TerminalProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);

  const { isRunning, stats } = useEmulator();

  const prevRunning = useRef(isRunning);
  const wakeupPending = useRef(false);
  const hasBooted = useRef(false);
  const muteRef = useRef(false);

  const streamType = port === 0 ? 'serial0' : 'serial1';
  const { write } = useTerminalStream(streamType, (char) => {
    if (!muteRef.current) {
      termRef.current?.write(char);
    }
  });

  /** Sends `stty` to the guest to sync dimensions. Mutes output to hide the echoed command. */
  const syncGuestTerminalSize = useCallback(
    (cols: number, rows: number) => {
      if (!hasBooted.current) return;

      muteRef.current = true;
      write(`stty cols ${cols} rows ${rows} 2>/dev/null; kill -WINCH $$ 2>/dev/null\n`);

      setTimeout(() => {
        muteRef.current = false;
      }, 200);
    },
    [write],
  );

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new Terminal({
      theme: {
        background: 'transparent',
        foreground: '#b8c4d0',
        cursor: '#06b6d4',
        cursorAccent: '#000000',
        selectionBackground: 'rgba(6, 182, 212, 0.15)',
        selectionForeground: '#e2e8f0',
      },
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: 16,
      lineHeight: 1.45,
      cursorBlink: true,
      scrollback: 1000,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);

    setTimeout(() => fitAddon.fit(), 50);

    term.writeln('\x1b[38;5;240mClick Connect to boot instance.\x1b[0m');
    termRef.current = term;

    const ro = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        try {
          fitAddon.fit();
          syncGuestTerminalSize(term.cols, term.rows);
        } catch { }
      });
    });
    ro.observe(containerRef.current);

    const onDataDisposable = term.onData((data) => write(data));

    return () => {
      ro.disconnect();
      onDataDisposable.dispose();
      term.dispose();
    };
  }, [write, syncGuestTerminalSize]);

  useEffect(() => {
    if (!termRef.current) return;

    if (isRunning !== prevRunning.current) {
      if (isRunning) {
        termRef.current.clear();
        termRef.current.writeln('\x1b[36m[System]\x1b[0m Allocating memory and booting kernel...');
        wakeupPending.current = true;
        hasBooted.current = false;
      } else {
        wakeupPending.current = false;
        hasBooted.current = false;
        termRef.current.writeln('\r\n\x1b[31m[System]\x1b[0m Connection terminated.');
        termRef.current.writeln('\x1b[38;5;240m[System] Offline. Click Connect to boot instance.\x1b[0m');
      }

      prevRunning.current = isRunning;
    }
  }, [isRunning]);

  useEffect(() => {
    if (wakeupPending.current && !hasBooted.current && stats && Number(stats.speed) > 0) {
      const timer = setTimeout(() => {
        write('\n');
        hasBooted.current = true;
        wakeupPending.current = false;

        if (termRef.current) {
          setTimeout(() => {
            syncGuestTerminalSize(termRef.current!.cols, termRef.current!.rows);
          }, 500);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [stats, write, syncGuestTerminalSize]);

  return (
    <div className={`w-full h-full overflow-hidden ${className}`}>
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
};
