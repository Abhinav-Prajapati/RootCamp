/**
 * @file useTaskEditor.ts
 * @description Encapsulates all business logic for the TaskEditor view:
 * - CodeMirror shell extensions + grader autocomplete
 * - Debounced task description with optimistic local state
 * - Emulator start/stop and live stats
 * - Task runner (setup / eval / cleanup script execution)
 * - Grader result listener
 */

import { autocompletion, CompletionContext } from '@codemirror/autocomplete';
import { StreamLanguage } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { EDITOR_DEBOUNCE_MS } from '@/config';
import { useEmulatorStore } from '@/features/emulator/store';
import { useGrader } from '@/features/grader/use-grader';
import { useTaskRunner } from '@/features/grader/use-task-runner';

import type { Task } from '../../types';
import { useDebouncedCallback } from './useDebouncedCallback';

interface UseTaskEditorOptions {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  allModuleTaskIds: string[];
  updateTask: <K extends keyof Task>(topicIndex: number, taskIndex: number, field: K, value: Task[K]) => void;
}

export function useTaskEditor({
  task,
  topicIndex,
  taskIndex,
  updateTask,
}: UseTaskEditorOptions) {

  const customCompletions = useCallback((context: CompletionContext) => {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) return null;

    return {
      from: word.from,
      options: [
        {
          label: 'apply-pass',
          type: 'keyword',
          detail: 'Inject Grader Pass Payload',
          apply: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${task.id}","status":"passed"}'\n`,
        },
        {
          label: 'apply-fail',
          type: 'keyword',
          detail: 'Inject Grader Fail Payload',
          apply: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${task.id}","status":"failed"}'\n`,
        },
        { label: 'echo', type: 'function' },
        { label: 'grep', type: 'function' },
        { label: 'awk', type: 'function' },
        { label: 'sed', type: 'function' },
        { label: 'cat', type: 'function' },
        { label: 'chmod', type: 'function' },
        { label: 'chown', type: 'function' },
        { label: 'mkdir', type: 'function' },
      ],
    };
  }, [task.id]);

  const editorExtensions = useMemo(() => [
    StreamLanguage.define(shell),
    autocompletion({ override: [customCompletions] }),
  ], [customCompletions]);

  const [localDesc, setLocalDesc] = useState(task.description ?? '');
  const prevPropDesc = useRef(task.description ?? '');
  const latestDescRef = useRef(task.description ?? '');

  useEffect(() => {
    if (task.description !== prevPropDesc.current) {
      prevPropDesc.current = task.description ?? '';
      if (task.description !== latestDescRef.current) {
        setLocalDesc(task.description ?? '');
        latestDescRef.current = task.description ?? '';
      }
    }
  }, [task.description]);

  const { debounced: debouncedUpdateDesc } = useDebouncedCallback(
    (value: string) => updateTask(topicIndex, taskIndex, 'description', value),
    EDITOR_DEBOUNCE_MS,
  );

  const handleDescChange = (value: string) => {
    setLocalDesc(value);
    latestDescRef.current = value;
    debouncedUpdateDesc(value);
  };

  const { isRunning, isStarting, start: startEmulator, stop: stopEmulator, downloadProgress, stats: termStats } = useEmulatorStore();
  const handleTerminalToggle = () => isRunning ? stopEmulator() : startEmulator();

  const { runSetup, runCleanup, runTest, runSolution } = useTaskRunner();

  const handleRunSetup = () => {
    runSetup(task);
    toast('Setup script executed in terminal');
  };

  const handleRunCleanup = () => {
    runCleanup(task);
    toast('Cleanup script executed in terminal');
  };

  const handleRunTest = () => {
    runTest(task);
    toast('Eval script executed in terminal');
  };

  const handleRunSolution = () => {
    runSolution(task);
    toast('Solution script executed in terminal');
  };

  useGrader((result) => {
    if (result.id === task.id) {
      if (result.status === 'passed') {
        toast.success('Evaluation Passed!', { description: 'The script successfully validated the task.' });
      } else {
        toast.error('Evaluation Failed', { description: 'The script did not pass the validation criteria.' });
      }
    }
  });

  return {
    editorExtensions,
    localDesc,
    handleDescChange,
    isRunning,
    isStarting,
    handleTerminalToggle,
    downloadProgress,
    termStats,
    handleRunSetup,
    handleRunCleanup,
    handleRunTest,
    handleRunSolution,
  };
}
