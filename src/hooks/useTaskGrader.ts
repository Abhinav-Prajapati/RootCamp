// src/hooks/useTaskGrader.ts
import { useEffect, useRef, useCallback } from 'react';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { type Task } from '@/lib/types';

/**
 * The Engine: Buffers raw serial output and parses for the @@GRADER@@ signature.
 */
export class HeadlessGrader {
  private buffer: string = '';
  private onResultCallback: (result: { id: string; status: 'passed' | 'failed' }) => void;

  constructor(onResult: (result: { id: string; status: 'passed' | 'failed' }) => void) {
    this.onResultCallback = onResult;
  }

  public handleSerialOutput(char: string) {
    this.buffer += char;

    if (this.buffer.includes('\n')) {
      this.processBuffer();
    }
  }

  /*
    The grader looks for lines containing the @@GRADER@@ signature. It then attempts to extract and parse the 
    JSON payload that follows this signature. The JSON is expected to contain an "id" and a "status" field, 
    which are passed to the onResultCallback for further processing (e.g., updating task status in the UI).
  */

  private processBuffer() {
    const lines = this.buffer.split('\n');

    this.buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.includes('@@GRADER@@')) {
        try {
          const match = line.match(/@@GRADER@@({.*})/);
          if (!match || !match[1]) continue;

          let jsonString = match[1].trim();

          jsonString = jsonString.replace(/\x1b\[[0-9;]*m/g, '').replace(/\[.*?[a-zA-Z]/g, '');
          jsonString = jsonString.replace(/\\"/g, '"');

          const result = JSON.parse(jsonString);

          if (result && result.id && result.status) {
            this.onResultCallback(result);
          }
        } catch (e) {
          console.error("Failed to parse grader JSON from line:", line, e);
        }
      }
    }
  }
}

/**
 * The Hook: Manages the grader lifecycle and provides a manual trigger function.
 */
export function useTaskGrader(
  manager: LinuxEmulatorManager | null,
  onTaskGraded: (id: string, status: 'passed' | 'failed') => void
) {
  const graderRef = useRef<HeadlessGrader | null>(null);

  useEffect(() => {
    if (!manager) return;

    graderRef.current = new HeadlessGrader((result) => {
      onTaskGraded(result.id, result.status);
    });

    const handleOutput = (char: string) => {
      graderRef.current?.handleSerialOutput(char);
    };

    manager.on('serial1_output', handleOutput);

    return () => {
      manager.off('serial1_output', handleOutput);
    };
  }, [manager, onTaskGraded]);

  const runTest = useCallback((task: Task) => {
    if (!manager) {
      console.warn("Cannot run test: Emulator is not connected.");
      return;
    }

    if (!task.verify_command) {
      console.error(`Task ${task.id} has no verify_command defined.`);
      return;
    }

    const command = task.verify_command.endsWith('\n')
      ? task.verify_command
      : `${task.verify_command}\n`;

    manager.sendSerial1(command);
  }, [manager]);

  const runSetup = useCallback((task: Task) => {
    if (!manager || !task.has_setup || !task.setup_script) return;
    const command = task.setup_script.endsWith('\n')
      ? task.setup_script
      : `${task.setup_script}\n`;
    manager.sendSerial1(command);
  }, [manager]);

  const runCleanup = useCallback((task: Task) => {
    if (!manager || !task.cleanup_script) return;
    const command = task.cleanup_script.endsWith('\n')
      ? task.cleanup_script
      : `${task.cleanup_script}\n`;
    manager.sendSerial1(command);
  }, [manager]);

  return { runTest, runSetup, runCleanup };
}