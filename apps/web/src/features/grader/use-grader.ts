/**
 * Hook that creates a HeadlessGrader and feeds it serial1 output.
 * Calls `onResult` whenever a @@GRADER@@ result is parsed.
 */
import { useEffect, useRef } from 'react';

import { type GraderResult,HeadlessGrader } from './headless-grader';

import { useTerminalStream } from '../terminal/hooks/use-terminal-stream';

export function useGrader(onResult: (result: GraderResult) => void) {
  const graderRef = useRef<HeadlessGrader | null>(null);

  useEffect(() => {
    graderRef.current = new HeadlessGrader();
    graderRef.current.onResult = onResult;

    return () => {
      if (graderRef.current) {
        graderRef.current.onResult = null;
      }
    };
  }, [onResult]);

  useTerminalStream('serial1', (chunk: string) => {
    graderRef.current?.handleSerialOutput(chunk);
  });
}