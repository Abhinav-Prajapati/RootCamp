import { useEffect, useRef, useCallback, useState } from 'react';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { type Task } from '../../types';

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

export function useTaskManager(
  manager: LinuxEmulatorManager | null,
  activeTask: ManagedTask | undefined,
  onTaskGraded: (id: string, status: 'passed' | 'failed') => void
) {
  const [isTerminalReady, setIsTerminalReady] = useState(false);
  const graderRef = useRef<HeadlessGrader | null>(null);
  const prevTaskRef = useRef<ManagedTask | null>(null);
  const pendingSetupRef = useRef<ManagedTask | null>(null);

  useEffect(() => {
    if (!manager) return;
    const handleStats = (data: any) => {
      setIsTerminalReady(Number(data.speed) > 0);
    };
    manager.on('stats', handleStats);
    return () => manager.off('stats', handleStats);
  }, [manager]);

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

  useEffect(() => {
    if (!manager || !activeTask) return;

    const taskChanged = prevTaskRef.current?.id !== activeTask.id;

    if (taskChanged) {
      if (prevTaskRef.current && prevTaskRef.current.status !== 'passed') {
        runCleanup(prevTaskRef.current);
      }
      if (activeTask.status !== 'passed') {
        if (isTerminalReady) runSetup(activeTask);
        else pendingSetupRef.current = activeTask;
      } else {
        pendingSetupRef.current = null;
      }
    } else {
      if (prevTaskRef.current?.status !== 'passed' && activeTask.status === 'passed') {
        runCleanup(activeTask);
        pendingSetupRef.current = null;
      }
    }

    prevTaskRef.current = activeTask;
  }, [activeTask, manager, runSetup, runCleanup, isTerminalReady]);

  useEffect(() => {
    if (isTerminalReady && pendingSetupRef.current) {
      const timer = setTimeout(() => {
        runSetup(pendingSetupRef.current!);
        pendingSetupRef.current = null;
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isTerminalReady, runSetup]);

  const runTest = useCallback((task: Task) => {
    if (!manager) return;
    if (!task.verify_command) return;
    const command = task.verify_command.endsWith('\n') ? task.verify_command : `${task.verify_command}\n`;
    manager.sendSerial1(command);
  }, [manager]);

  return { runTest, runSetup, isTerminalReady };
}