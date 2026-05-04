// src/hooks/useTaskGrader.ts
import { useEffect, useRef, useCallback } from 'react';
import { LinuxEmulatorManager } from '../emulator-manager';
import { type Task } from '@/lib/tasks';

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

  private processBuffer() {
    const lines = this.buffer.split('\n');

    this.buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.includes('@@GRADER@@')) {
        try {
          const jsonString = line.split('@@GRADER@@')[1].trim();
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

    if (!task.verifyCommand) {
      console.error(`Task ${task.id} has no verifyCommand defined.`);
      return;
    }

    const command = task.verifyCommand.endsWith('\n')
      ? task.verifyCommand
      : `${task.verifyCommand}\n`;

    manager.sendSerial1(command);
  }, [manager]);

  return { runTest };
}