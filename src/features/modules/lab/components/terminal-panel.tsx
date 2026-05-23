/**
 * Thin wrapper that renders a V86Terminal on serial port 0.
 * Exists so the terminal can be passed as a slot to ContentArea.
 */
import { V86Terminal } from '@/components/terminal/V86Terminal';

export const TerminalPanel = () => {
  return (
    <div className="h-full w-full relative">
      <V86Terminal port={0} />
    </div>
  );
};