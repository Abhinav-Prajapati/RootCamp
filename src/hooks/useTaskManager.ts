import { useEffect, useRef, useCallback, useState } from 'react';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { type Task } from '@/lib/types';

// Extend Task locally so the hook knows about the UI 'status' property
type ManagedTask = Task & { status: 'pending' | 'passed' | 'failed' };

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
 * Unified Hook: Manages Grader, Setup, Cleanup, and Terminal Readiness automatically.
 */
export function useTaskManager(
  manager: LinuxEmulatorManager | null,
  activeTask: ManagedTask | undefined,
  onTaskGraded: (id: string, status: 'passed' | 'failed') => void
) {
  const [isTerminalReady, setIsTerminalReady] = useState(false);
  const graderRef = useRef<HeadlessGrader | null>(null);
  const prevTaskRef = useRef<ManagedTask | null>(null);
  const pendingSetupRef = useRef<ManagedTask | null>(null);

  // 1. Track Terminal Readiness
  useEffect(() => {
    if (!manager) return;
    const handleStats = (data: any) => {
      setIsTerminalReady(Number(data.speed) > 0);
    };
    manager.on('stats', handleStats);
    return () => manager.off('stats', handleStats);
  }, [manager]);

  // 2. Initialize Grader Listener
  useEffect(() => {
    if (!manager) return;

    graderRef.current = new HeadlessGrader((result) => {
      onTaskGraded(result.id, result.status);
    });

    const handleOutput = (char: string) => {
      graderRef.current?.handleSerialOutput(char);
    };

    manager.on('serial1_output', handleOutput);
    return () => manager.off('serial1_output', handleOutput);
  }, [manager, onTaskGraded]);

  // 3. Internal Execution Helpers
  const runSetup = useCallback((task: Task) => {
    if (!manager || !task.has_setup || !task.setup_script) return;
    const command = task.setup_script.endsWith('\n') ? task.setup_script : `${task.setup_script}\n`;
    manager.sendSerial1(command);
  }, [manager]);

  const runCleanup = useCallback((task: Task) => {
    if (!manager || !task.cleanup_script) return;
    const command = task.cleanup_script.endsWith('\n') ? task.cleanup_script : `${task.cleanup_script}\n`;
    manager.sendSerial1(command);
  }, [manager]);

  // 4. Task Lifecycle Management (Auto Setup/Cleanup)
  useEffect(() => {
    if (!manager || !activeTask) return;

    const taskChanged = prevTaskRef.current?.id !== activeTask.id;

    if (taskChanged) {
      // Clean up previous abandoned task
      if (prevTaskRef.current && prevTaskRef.current.status !== 'passed') {
        runCleanup(prevTaskRef.current);
      }
      // Setup new task if not already passed
      if (activeTask.status !== 'passed') {
        if (isTerminalReady) {
          runSetup(activeTask);
        } else {
          pendingSetupRef.current = activeTask;
        }
      } else {
        pendingSetupRef.current = null;
      }
      prevTaskRef.current = activeTask;
    } else {
      // Task is the same, but just passed
      if (prevTaskRef.current?.status !== 'passed' && activeTask.status === 'passed') {
        runCleanup(activeTask);
        prevTaskRef.current = activeTask;
        pendingSetupRef.current = null;
      }
    }
  }, [activeTask, manager, runSetup, runCleanup, isTerminalReady]);

  // 5. Flush pending setup when terminal becomes ready
  useEffect(() => {
    if (isTerminalReady && pendingSetupRef.current) {
      const timer = setTimeout(() => {
        runSetup(pendingSetupRef.current!);
        pendingSetupRef.current = null;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isTerminalReady, runSetup]);

  // 6. Expose the manual trigger for the UI
  const runTest = useCallback((task: Task) => {
    if (!manager) return;
    if (!task.verify_command) {
      console.error(`Task ${task.id} has no verify_command defined.`);
      return;
    }
    const command = task.verify_command.endsWith('\n') ? task.verify_command : `${task.verify_command}\n`;
    manager.sendSerial1(command);
  }, [manager]);

  return { runTest, isTerminalReady };
}