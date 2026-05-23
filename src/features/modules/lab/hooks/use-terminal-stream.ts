/**
 * Hook that subscribes to a V86 serial stream (serial0 or serial1) and
 * provides a `write` function to send data back to that stream.
 */
import { useEffect, useCallback } from 'react';
import { useEmulator } from '@/providers/emulator-context';

type StreamType = 'serial0' | 'serial1';

export function useTerminalStream(
  streamType: StreamType,
  onData?: (data: string) => void
) {
  const { manager } = useEmulator();

  useEffect(() => {
    if (!manager || !onData) return;

    const eventName = streamType === 'serial0' ? 'serial0_output' : 'serial1_output';
    manager.on(eventName, onData);
    return () => manager.off(eventName, onData);
  }, [manager, streamType, onData]);

  const write = useCallback((data: string) => {
    if (!manager) return;
    if (streamType === 'serial0') {
      manager.sendSerial0(data);
    } else {
      manager.sendSerial1(data);
    }
  }, [manager, streamType]);

  return { write };
}