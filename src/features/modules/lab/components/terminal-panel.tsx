/**
 * Thin wrapper that renders a V86Terminal on serial port 0.
 * Exists so the terminal can be passed as a slot to ContentArea.
 */
import { useRef } from 'react';
import { V86Terminal, type V86TerminalHandle } from '@/features/terminal/components/V86Terminal';
import { useTerminalController } from '@/features/terminal/hooks/use-terminal-controller';

export const TerminalPanel = () => {
  const terminalRef = useRef<V86TerminalHandle>(null);
  const { write, syncGuestTerminalSize } = useTerminalController(0, terminalRef);

  return (
    <div className="h-full w-full relative">
      <V86Terminal 
        ref={terminalRef}
        onInput={write}
        onResize={syncGuestTerminalSize}
      />
    </div>
  );
};