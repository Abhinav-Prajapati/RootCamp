import { useCallback, useEffect, useRef } from 'react';

import { useEmulatorStore } from '@/features/emulator/store';
import type { V86TerminalHandle } from '../components/V86Terminal';
import { useTerminalStream } from './use-terminal-stream';

export function useTerminalController(
  port: 0 | 1,
  terminalRef: React.RefObject<V86TerminalHandle | null>
) {
  const { isRunning, stats } = useEmulatorStore();
  const prevRunning = useRef(isRunning);
  const wakeupPending = useRef(false);
  const hasBooted = useRef(false);
  const muteRef = useRef(false);

  const streamType = port === 0 ? 'serial0' : 'serial1';

  const { write } = useTerminalStream(streamType, (char) => {
    if (!muteRef.current) {
      terminalRef.current?.write(char);
    }
  });

  const syncGuestTerminalSize = useCallback(
    (cols: number, rows: number) => {
      if (!hasBooted.current) return;
      muteRef.current = true;
      write(`stty cols ${cols} rows ${rows} 2>/dev/null; kill -WINCH $$ 2>/dev/null\n`);
      setTimeout(() => {
        muteRef.current = false;
      }, 200);
    },
    [write]
  );

  useEffect(() => {
    if (!terminalRef.current) return;
    if (isRunning !== prevRunning.current) {
      if (isRunning) {
        terminalRef.current.clear();
        terminalRef.current.writeln('\x1b[36m[System]\x1b[0m Starting VM...');
        wakeupPending.current = true;
        hasBooted.current = false;
      } else {
        wakeupPending.current = false;
        hasBooted.current = false;
        terminalRef.current.writeln('\r\n\x1b[31m[System]\x1b[0m Connection terminated.');
        terminalRef.current.writeln('\x1b[38;5;240m[System] Offline click connect to boot.\x1b[0m');
      }
      prevRunning.current = isRunning;
    }
  }, [isRunning]);

  useEffect(() => {
    if (wakeupPending.current && !hasBooted.current && stats && Number(stats.speed) > 0) {
      const timer = setTimeout(() => {
        terminalRef.current?.clear();
        write('\x0c');
        hasBooted.current = true;
        wakeupPending.current = false;
        if (terminalRef.current) {
          setTimeout(() => {
            syncGuestTerminalSize(terminalRef.current!.cols, terminalRef.current!.rows);
          }, 500);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [stats, write, syncGuestTerminalSize]);

  useEffect(() => {
    if (!isRunning && !prevRunning.current) {
      const timer = setTimeout(() => {
        terminalRef.current?.writeln('\x1b[38;5;240mClick Connect to boot instance.\x1b[0m');
      }, 100);
      return () => clearTimeout(timer);
    } else if (isRunning) {
      hasBooted.current = true;
      const timer = setTimeout(() => {
        terminalRef.current?.clear();
        write('\x0c'); // Redraw prompt after ResizeObserver's 200ms mute window expires
      }, 350);
      return () => clearTimeout(timer);
    }
  }, []);

  return { write, syncGuestTerminalSize };
}
