/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */


import CodeMirror from '@uiw/react-codemirror';

import { EDITOR_DEBOUNCE_MS } from '@/config';
import { MarkdownEditor } from '@/features/builder/components/markdown-editor';
import { useState, useRef } from 'react';

import type { Task } from '../../types';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { useTaskEditor } from '../hooks/useTaskEditor';

interface TaskEditorProps {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  totalTasks: number;
  allModuleTaskIds: string[];
  updateTask: <K extends keyof Task>(topicIndex: number, taskIndex: number, field: K, value: Task[K]) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
  activeTaskSubTab: string;
  componentsContainer: HTMLElement | null;
  fieldsContainer: HTMLElement | null;
}

export function TaskEditor({ 
  task, topicIndex, taskIndex, allModuleTaskIds, 
  updateTask,
  activeTaskSubTab, componentsContainer, fieldsContainer
}: TaskEditorProps) {
  const {
    editorExtensions,
  } = useTaskEditor({ task, topicIndex, taskIndex, allModuleTaskIds, updateTask });

  // Debounced task description logic — timer auto-cleans on unmount
  const [localDesc, setLocalDesc] = useState(task.description ?? '');
  const prevPropDesc = useRef(task.description ?? '');
  const latestDescRef = useRef(task.description ?? '');

  if (task.description !== prevPropDesc.current) {
    prevPropDesc.current = task.description ?? '';
    if (task.description !== latestDescRef.current) {
      setLocalDesc(task.description ?? '');
      latestDescRef.current = task.description ?? '';
    }
  }

  const { debounced: debouncedUpdateDesc } = useDebouncedCallback(
    (value: string) => updateTask(topicIndex, taskIndex, 'description', value),
    EDITOR_DEBOUNCE_MS,
  );

  const handleDescChange = (value: string) => {
    setLocalDesc(value);
    latestDescRef.current = value;
    debouncedUpdateDesc(value);
  };

  if (activeTaskSubTab === 'task-content') {
    return (
      <div className="flex-1 flex flex-col min-h-0 h-full relative w-full">
        <MarkdownEditor
          contentString={localDesc}
          onChange={handleDescChange}
          title={task.title || "Task"}
          componentsContainer={componentsContainer}
          fieldsContainer={fieldsContainer}
        />
      </div>
    );
  }

  // Scripts tabs
  return (
    <div className="p-6 flex-1 overflow-y-auto max-w-4xl mx-auto w-full">
      {activeTaskSubTab === 'validation' && (
        <div className="space-y-4">
          {task.isCtf ? (
            <div className="text-muted-foreground text-sm">
              CTF Flag validation is configured in the Right Sidebar (Task Settings).
            </div>
          ) : (
            <div>
              <label className="text-xs font-bold text-foreground/70 mb-2 block">Eval Script (Bash)</label>
              <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                <CodeMirror height="400px" value={task.verifyCommand || '#!/bin/bash\n\n# Write your eval script here...\n# Type apply-pass or apply-fail to auto-complete payload\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'verifyCommand', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full" />
              </div>
              <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1.5 font-sans tracking-wide">
                <span>Type</span>
                <code className="text-emerald-500 font-bold bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20">apply-pass</code>
                <span>or</span>
                <code className="text-rose-500 font-bold bg-rose-500/10 px-1 py-0.5 rounded border border-rose-500/20">apply-fail</code>
                <span>and press Enter to auto-complete the payload.</span>
              </p>
            </div>
          )}
        </div>
      )}

      {activeTaskSubTab === 'setup' && task.hasSetup && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-foreground/70 mb-2 block">Setup Script (Bash)</label>
            <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
              <CodeMirror height="400px" value={task.setupScript || '#!/bin/bash\n\n# Write your setup script here...\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setupScript', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full" />
            </div>
          </div>
        </div>
      )}

      {activeTaskSubTab === 'cleanup' && task.hasSetup && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-foreground/70 mb-2 block">Cleanup Script (Bash)</label>
            <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
              <CodeMirror height="400px" value={task.cleanupScript || '#!/bin/bash\n\n# Write your cleanup script here...\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanupScript', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}