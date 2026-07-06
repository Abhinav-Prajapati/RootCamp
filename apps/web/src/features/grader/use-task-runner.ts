/**
 * Hook that sends task lifecycle scripts (setup, cleanup, verify) to the
 * emulator over serial1. Commands run invisibly — they don't appear in
 * the user-facing terminal (serial0).
 */
import { useCallback } from 'react';

import type { Task } from '../modules/types';
import { useTerminalStream } from '../terminal/hooks/use-terminal-stream';

export function useTaskRunner() {
  const { write } = useTerminalStream('serial1');

  const runSetup = useCallback((task: Task) => {
    if (!task.hasSetup || !task.setupScript) return;
    const command = task.setupScript.endsWith('\n') ? task.setupScript : `${task.setupScript}\n`;
    write(command);
  }, [write]);

  const runCleanup = useCallback((task: Task) => {
    if (!task.cleanupScript) return;
    const command = task.cleanupScript.endsWith('\n') ? task.cleanupScript : `${task.cleanupScript}\n`;
    write(command);
  }, [write]);

  const runTest = useCallback((task: Task) => {
    if (!task.verifyCommand) return;
    const command = task.verifyCommand.endsWith('\n') ? task.verifyCommand : `${task.verifyCommand}\n`;
    write(command);
  }, [write]);

  const runSolution = useCallback((task: Task) => {
    if (!task.solution) return;
    const command = task.solution.endsWith('\n') ? task.solution : `${task.solution}\n`;
    write(command);
  }, [write]);

  return { runSetup, runCleanup, runTest, runSolution };
}