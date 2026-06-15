/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */

import { createPortal } from 'react-dom';
import CodeMirror from '@uiw/react-codemirror';
import { Button } from "@/components/ui/button";
import { EDITOR_DEBOUNCE_MS } from '@/config';
import { useCallback, useEffect, useRef, useState } from 'react';
import { blocksConfig } from '@/features/builder/blocks.config';
import { BuilderRoot, Canvas, Palette, PropertiesPanel } from '@/features/builder';

import type { Task } from '../../types';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { useTaskEditor } from '../hooks/useTaskEditor';

interface TaskEditorProps {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  totalTasks: number;
  allModuleTaskIds: string[];
  updateTask: (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
  activeTaskSubTab: string;
  componentsContainer: HTMLElement | null;
  fieldsContainer: HTMLElement | null;
}

export function TaskEditor({ 
  task, topicIndex, taskIndex, totalTasks, allModuleTaskIds, 
  updateTask, removeTask, moveTask,
  activeTaskSubTab, componentsContainer, fieldsContainer
}: TaskEditorProps) {
  const {
    editorExtensions,
    markdownEditorExtensions,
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
    let builderData: any = { content: [], root: { props: { title: task.title || "Task" } }, zones: {} };
    let isLegacy = false;

    const sanitizeBuilderData = (data: any) => {
      if (!data) return data;
      if (Array.isArray(data.content)) {
        data.content.forEach((item: any, i: number) => {
          if (!item.props) item.props = {};
          if (!item.props.id) item.props.id = `item-${Date.now()}-${i}`;
        });
      }
      if (data.zones) {
        Object.keys(data.zones).forEach(zoneKey => {
          if (Array.isArray(data.zones[zoneKey])) {
            data.zones[zoneKey].forEach((item: any, i: number) => {
              if (!item.props) item.props = {};
              if (!item.props.id) item.props.id = `item-${zoneKey}-${Date.now()}-${i}`;
            });
          }
        });
      }
      return data;
    };

    if (localDesc) {
      try {
        const parsed = JSON.parse(localDesc);
        if (parsed && typeof parsed === 'object' && ('content' in parsed || 'zones' in parsed)) {
          builderData = sanitizeBuilderData(parsed);
        } else {
          isLegacy = true;
        }
      } catch {
        isLegacy = true;
      }
    }

    return (
      <div className="flex-1 flex flex-col min-h-0 h-full relative w-full">
        {isLegacy ? (
          <div className="p-4 flex flex-col h-full max-w-4xl mx-auto w-full">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-yellow-500/80 font-medium tracking-wide">Legacy Markdown Content Detected</span>
              <Button variant="outline" size="sm" onClick={() => {
                const newData = { 
                  content: [{ type: "Paragraph", props: { text: localDesc, id: `Paragraph-${Date.now()}` } }], 
                };
                handleDescChange(JSON.stringify(newData));
              }}>
                Convert to Visual Editor
              </Button>
            </div>
            <div className="border border-primary/20 bg-[#0a0e17] flex-1 rounded-md overflow-hidden">
              <CodeMirror
                value={localDesc}
                theme="dark"
                extensions={markdownEditorExtensions}
                onChange={handleDescChange}
                className="text-[14px] h-full"
                basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true }}
              />
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-hidden flex flex-col">
            <BuilderRoot
              config={blocksConfig}
              initialData={builderData}
              onChange={(data) => {
                handleDescChange(JSON.stringify(data));
              }}
            >
              <Canvas config={blocksConfig} />
              {componentsContainer && createPortal(<Palette config={blocksConfig} />, componentsContainer)}
              {fieldsContainer && createPortal(<PropertiesPanel config={blocksConfig} />, fieldsContainer)}
            </BuilderRoot>
          </div>
        )}
      </div>
    );
  }

  // Scripts tabs
  return (
    <div className="p-6 flex-1 overflow-y-auto max-w-4xl mx-auto w-full">
      {activeTaskSubTab === 'validation' && (
        <div className="space-y-4">
          {task.is_ctf ? (
            <div className="text-muted-foreground text-sm">
              CTF Flag validation is configured in the Right Sidebar (Task Settings).
            </div>
          ) : (
            <div>
              <label className="text-xs font-bold text-foreground/70 mb-2 block">Eval Script (Bash)</label>
              <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                <CodeMirror value={task.verify_command ?? ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'verify_command', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[150px]" />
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

      {activeTaskSubTab === 'setup' && task.has_setup && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-foreground/70 mb-2 block">Setup Script (Bash)</label>
            <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
              <CodeMirror value={task.setup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[150px]" />
            </div>
          </div>
        </div>
      )}

      {activeTaskSubTab === 'cleanup' && task.has_setup && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-foreground/70 mb-2 block">Cleanup Script (Bash)</label>
            <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
              <CodeMirror value={task.cleanup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[150px]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}