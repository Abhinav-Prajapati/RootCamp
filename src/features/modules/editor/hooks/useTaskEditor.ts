/**
 * @file useTaskEditor.ts
 * @description Encapsulates all business logic for the TaskEditor view:
 * duplicate ID detection, CodeMirror config, and ID change handling.
 */

import { autocompletion, CompletionContext } from '@codemirror/autocomplete';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { StreamLanguage } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { useCallback,useMemo } from 'react';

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
}: UseTaskEditorOptions) {
  // Custom Auto-Complete Logic for Bash and Grader Injection
  const customCompletions = useCallback((context: CompletionContext) => {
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
  }, [task.id]);

  const editorExtensions = useMemo(() => [
    StreamLanguage.define(shell),
    autocompletion({ override: [customCompletions] })
  ], [customCompletions]);

  const markdownEditorExtensions = useMemo(() => [
    markdown({ base: markdownLanguage, codeLanguages: languages }),
  ], []);

  return {
    editorExtensions,
    markdownEditorExtensions,
  };
}
