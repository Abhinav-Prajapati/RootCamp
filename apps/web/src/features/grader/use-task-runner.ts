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
    if (!task.has_setup || !task.setup_script) return;
    const command = task.setup_script.endsWith('\n') ? task.setup_script : `${task.setup_script}\n`;
    write(command);
  }, [write]);

  const runCleanup = useCallback((task: Task) => {
    if (!task.cleanup_script) return;
    const command = task.cleanup_script.endsWith('\n') ? task.cleanup_script : `${task.cleanup_script}\n`;
    write(command);
  }, [write]);

  const runTest = useCallback((task: Task) => {
    if (!task.verify_command) return;
    const command = task.verify_command.endsWith('\n') ? task.verify_command : `${task.verify_command}\n`;
    write(command);
  }, [write]);

  return { runSetup, runCleanup, runTest };
}