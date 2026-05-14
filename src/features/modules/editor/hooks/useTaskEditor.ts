/**
 * @file useTaskEditor.ts
 * @description Encapsulates all business logic for the TaskEditor view:
 * preview mode, duplicate ID detection, CodeMirror config, and ID change handling.
 */

import { useState, useMemo } from 'react';
import { autocompletion, CompletionContext } from '@codemirror/autocomplete';
import { StreamLanguage } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import type { Task } from '../../types';

interface UseTaskEditorOptions {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  allModuleTaskIds: string[];
  updateTask: (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => void;
}

export function useTaskEditor({
  task,
  topicIndex,
  taskIndex,
  allModuleTaskIds,
  updateTask,
}: UseTaskEditorOptions) {
  const [previewMode, setPreviewMode] = useState(() => {
    return Boolean(task.description && task.description.trim().length > 0);
  });

  const togglePreviewMode = () => setPreviewMode(prev => !prev);

  // Check if this task ID appears more than once in the module
  const isDuplicateId = allModuleTaskIds.filter(id => id === task.id).length > 1;

  // Custom Auto-Complete Logic for Bash and Grader Injection
  const customCompletions = (context: CompletionContext) => {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) return null;

    return {
      from: word.from,
      options: [
        {
          label: "apply-pass",
          type: "keyword",
          detail: "Inject Grader Pass Payload",
          apply: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${task.id}","status":"passed"}'\n`
        },
        {
          label: "apply-fail",
          type: "keyword",
          detail: "Inject Grader Fail Payload",
          apply: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${task.id}","status":"failed"}'\n`
        },
        { label: "echo", type: "function" },
        { label: "grep", type: "function" },
        { label: "awk", type: "function" },
        { label: "sed", type: "function" },
        { label: "cat", type: "function" },
        { label: "chmod", type: "function" },
        { label: "chown", type: "function" },
        { label: "mkdir", type: "function" },
      ]
    };
  };

  const handleTaskIdChange = (newId: string) => {
    updateTask(topicIndex, taskIndex, 'id', newId);

    // Update any existing grader payloads in verify_command with the new task ID
    if (task.verify_command) {
      const updatedCommand = task.verify_command.replace(
        /"id":"[^"]*"/g,
        `"id":"${newId}"`
      );
      if (updatedCommand !== task.verify_command) {
        updateTask(topicIndex, taskIndex, 'verify_command', updatedCommand);
      }
    }
  };

  const editorExtensions = useMemo(() => [
    StreamLanguage.define(shell),
    autocompletion({ override: [customCompletions] })
  ], [task.id]);

  return {
    previewMode,
    togglePreviewMode,
    isDuplicateId,
    handleTaskIdChange,
    editorExtensions,
  };
}
