/**
 * Hook that subscribes to a V86 serial stream (serial0 or serial1) and
 * provides a `write` function to send data back to that stream.
 */
import { useCallback, useEffect, useRef } from 'react';

import { useEmulatorStore } from '@/features/emulator/store';

type StreamType = 'serial0' | 'serial1';

export function useTerminalStream(
  streamType: StreamType,
  onData?: (data: string) => void
) {
  const { manager } = useEmulatorStore();

  const onDataRef = useRef(onData);
  onDataRef.current = onData;

  useEffect(() => {
    if (!manager) return;

    const eventName = streamType === 'serial0' ? 'serial0_output' : 'serial1_output';
    const handler = (data: string) => {
      if (onDataRef.current) onDataRef.current(data);
    };
    manager.on(eventName, handler);
    return () => manager.off(eventName, handler);
  }, [manager, streamType]);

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