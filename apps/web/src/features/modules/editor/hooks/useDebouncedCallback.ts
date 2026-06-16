import { useCallback, useEffect, useRef } from 'react';

/**
 * Returns a debounced version of the given callback.
 * The timer is automatically cleared on unmount, preventing
 * setState-after-unmount bugs and stale closure data corruption.
 *
 * Optionally call `flush()` to fire the pending callback immediately
 * (e.g. before a save operation) or `cancel()` to drop it.
 */
export function useDebouncedCallback<T extends (...args: any[]) => void>(
  callback: T,
  delayMs: number,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbackRef = useRef(callback);

  // Always keep the latest callback so the debounced invocation
  // uses current closure values without restarting the timer.
  callbackRef.current = callback;

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      callbackRef.current(...([] as any));
    }
  }, []);

  const debounced = useCallback(
    (...args: Parameters<T>) => {
      cancel();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        callbackRef.current(...args);
      }, delayMs);
    },
    [delayMs, cancel],
  );

  // Clean up on unmount — this is the whole point of the hook.
  useEffect(() => cancel, [cancel]);

  return { debounced, cancel, flush };
}
