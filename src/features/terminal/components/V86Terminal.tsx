import 'xterm/css/xterm.css';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';

export interface V86TerminalHandle {
  write: (data: string) => void;
  writeln: (data: string) => void;
  clear: () => void;
  cols: number;
  rows: number;
}

interface V86TerminalProps {
  className?: string;
  onInput?: (data: string) => void;
  onResize?: (cols: number, rows: number) => void;
}

export const V86Terminal = forwardRef<V86TerminalHandle, V86TerminalProps>(
  ({ className = '', onInput, onResize }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const termRef = useRef<Terminal | null>(null);

    useImperativeHandle(ref, () => ({
      write: (data: string) => termRef.current?.write(data),
      writeln: (data: string) => termRef.current?.writeln(data),
      clear: () => termRef.current?.clear(),
      get cols() {
        return termRef.current?.cols ?? 80;
      },
      get rows() {
        return termRef.current?.rows ?? 24;
      },
    }));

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

      termRef.current = term;

      const ro = new ResizeObserver(() => {
        requestAnimationFrame(() => {
          try {
            fitAddon.fit();
            onResize?.(term.cols, term.rows);
          } catch {}
        });
      });
      ro.observe(containerRef.current);

      const onDataDisposable = term.onData((data) => onInput?.(data));

      return () => {
        ro.disconnect();
        onDataDisposable.dispose();
        term.dispose();
      };
    }, [onInput, onResize]);

    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <div ref={containerRef} className="h-full w-full" />
      </div>
    );
  }
);

V86Terminal.displayName = 'V86Terminal';
