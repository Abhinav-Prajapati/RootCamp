/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */

import CodeMirror from '@uiw/react-codemirror';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SwitchControl,
  SwitchHiddenInput,
  SwitchLabel,
  SwitchRoot,
  SwitchThumb,
} from "@/components/ui/switch";
import { EDITOR_DEBOUNCE_MS } from '@/config';

import type { Task } from '../../types';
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
}

export function TaskEditor({ task, topicIndex, taskIndex, totalTasks, allModuleTaskIds, updateTask, removeTask, moveTask }: TaskEditorProps) {
  const {
    editorExtensions,
    markdownEditorExtensions,
  } = useTaskEditor({ task, topicIndex, taskIndex, allModuleTaskIds, updateTask });

  // Scroll sync for task description panes
  const taskEditorScrollRef = useRef<HTMLDivElement>(null);
  const taskPreviewScrollRef = useRef<HTMLDivElement>(null);
  const isScrollingSynced = useRef<'editor' | 'preview' | null>(null);

  const handleTaskEditorScroll = useCallback(() => {
    if (isScrollingSynced.current === 'preview') return;
    isScrollingSynced.current = 'editor';
    const editorEl = taskEditorScrollRef.current;
    const previewEl = taskPreviewScrollRef.current;
    if (!editorEl || !previewEl) return;
    const ratio = editorEl.scrollTop / (editorEl.scrollHeight - editorEl.clientHeight || 1);
    previewEl.scrollTop = ratio * (previewEl.scrollHeight - previewEl.clientHeight);
    requestAnimationFrame(() => { isScrollingSynced.current = null; });
  }, []);

  const handleTaskPreviewScroll = useCallback(() => {
    if (isScrollingSynced.current === 'editor') return;
    isScrollingSynced.current = 'preview';
    const editorEl = taskEditorScrollRef.current;
    const previewEl = taskPreviewScrollRef.current;
    if (!editorEl || !previewEl) return;
    const ratio = previewEl.scrollTop / (previewEl.scrollHeight - previewEl.clientHeight || 1);
    editorEl.scrollTop = ratio * (editorEl.scrollHeight - editorEl.clientHeight);
    requestAnimationFrame(() => { isScrollingSynced.current = null; });
  }, []);

  const handleTaskEditorScrollRef = useRef(handleTaskEditorScroll);
  handleTaskEditorScrollRef.current = handleTaskEditorScroll;
  const handleTaskPreviewScrollRef = useRef(handleTaskPreviewScroll);
  handleTaskPreviewScrollRef.current = handleTaskPreviewScroll;

  useEffect(() => {
    const editorEl = taskEditorScrollRef.current;
    const previewEl = taskPreviewScrollRef.current;
    const onEditorScroll = () => handleTaskEditorScrollRef.current();
    const onPreviewScroll = () => handleTaskPreviewScrollRef.current();

    if (editorEl) editorEl.addEventListener('scroll', onEditorScroll, { passive: true });
    if (previewEl) previewEl.addEventListener('scroll', onPreviewScroll, { passive: true });
    return () => {
      if (editorEl) editorEl.removeEventListener('scroll', onEditorScroll);
      if (previewEl) previewEl.removeEventListener('scroll', onPreviewScroll);
    };
  }, []);

  // Debounced task description logic
  const [localDesc, setLocalDesc] = useState(task.description ?? '');
  const prevPropDesc = useRef(task.description ?? '');
  const latestDescRef = useRef(task.description ?? '');
  const descTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (task.description !== prevPropDesc.current) {
    prevPropDesc.current = task.description ?? '';
    if (task.description !== latestDescRef.current) {
      setLocalDesc(task.description ?? '');
      latestDescRef.current = task.description ?? '';
    }
  }

  const handleDescChange = (value: string) => {
    setLocalDesc(value);
    latestDescRef.current = value;
    if (descTimerRef.current) clearTimeout(descTimerRef.current);
    descTimerRef.current = setTimeout(() => {
      updateTask(topicIndex, taskIndex, 'description', value);
    }, EDITOR_DEBOUNCE_MS);
  };

  return (
    <div className={`p-6 rounded-none bg-background/50 border shadow-sm transition-colors font-orbitron relative border-primary/30 shadow-[0_0_10px_rgba(var(--color-primary),0.05)]`}>
      {/* Decorative top-left accent */}
      <div className={`absolute top-0 left-0 w-8 h-[1px] bg-primary`} />
      <div className={`absolute top-0 left-0 w-[1px] h-8 bg-primary`} />

      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-primary/20">
        <span className="font-bold text-primary/80 uppercase tracking-[0.2em]">TASK {taskIndex + 1}</span>
        <div className="flex items-center gap-1">
          <Button onClick={() => moveTask(topicIndex, taskIndex, 'up')} disabled={taskIndex === 0} variant="secondary" shape="simple">
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button onClick={() => moveTask(topicIndex, taskIndex, 'down')} disabled={taskIndex === totalTasks - 1} variant="secondary" shape="simple">
            <ChevronDown className="w-4 h-4" />
          </Button>
          <div className="w-[1px] h-4 bg-primary/30 mx-1" />
          <Button onClick={() => removeTask(topicIndex, taskIndex)} variant="destructive" shape="simple">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* ID & Title */}
      <div className="grid grid-cols-3 gap-5 mb-5">
        <div>
          <label htmlFor={`task-id-${taskIndex}`} className="font-bold text-primary/70 uppercase tracking-widest mb-2 block">Task ID</label>
          <Input id={`task-id-${taskIndex}`} readOnly value={task.id} className="bg-background/20 font-mono text-sm rounded-none tracking-wider border-primary/20 text-muted-foreground focus-visible:ring-0 cursor-default select-all" title="Task IDs are auto-generated and immutable" />
        </div>
        <div>
          <label htmlFor={`task-title-${taskIndex}`} className="font-bold text-primary/70 uppercase tracking-widest mb-2 block">UI Label (Title)</label>
          <Input id={`task-title-${taskIndex}`} value={task.title} onChange={(e) => updateTask(topicIndex, taskIndex, 'title', e.target.value)} className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50" />
        </div>
        <div>
          <label htmlFor={`task-xp-${taskIndex}`} className="font-bold text-primary/70 uppercase tracking-widest mb-2 block">XP Reward</label>
          <Input
            id={`task-xp-${taskIndex}`}
            type="number"
            min="0"
            value={task.xp === null || task.xp === undefined ? '' : String(task.xp)}
            onChange={(e) => {
              const inputValue = e.target.value;
              if (inputValue === '' || inputValue === '-') {
                updateTask(topicIndex, taskIndex, 'xp', '');
                return;
              }
              const numValue = parseInt(inputValue, 10);
              if (!isNaN(numValue) && numValue >= 0) {
                updateTask(topicIndex, taskIndex, 'xp', numValue);
              }
            }}
            onBlur={(e) => {
              const inputValue = e.target.value.trim();
              if (inputValue === '' || inputValue === '-') {
                updateTask(topicIndex, taskIndex, 'xp', 0);
              }
            }}
            className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50"
          />
        </div>

      </div>

      {/* Description — Side-by-side Edit + Live Preview */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <div className="font-bold text-primary/70 uppercase tracking-widest block">Instructions (Markdown)</div>
        </div>

        <div className="grid grid-cols-2 gap-0 border border-primary/20 rounded-none overflow-hidden">
          {/* Editor Pane */}
          <div className="relative border-r border-primary/20">
            <div className="bg-[#0a0e17] border-b border-primary/20 px-3 py-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-cyan-500/60 rounded-full" />
              <span className="text-[9px] font-bold text-primary/60 uppercase tracking-[0.2em]">Edit</span>
            </div>
            <div
              ref={taskEditorScrollRef}
              className="overflow-y-auto"
              style={{ maxHeight: '240px' }}
            >
              <CodeMirror
                value={localDesc}
                theme="dark"
                extensions={markdownEditorExtensions}
                onChange={handleDescChange}
                basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true }}
                style={{ fontSize: '16px', fontFamily: '"JetBrains Mono", monospace' }}
                className="min-h-[200px]"
                placeholder="Write task instructions in Markdown..."
              />
            </div>
          </div>

          {/* Preview Pane */}
          <div className="relative bg-[#060a12]">
            <div className="bg-[#0a0e17] border-b border-primary/20 px-3 py-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-500/60 rounded-full" />
              <span className="text-[9px] font-bold text-primary/60 uppercase tracking-[0.2em]">Preview</span>
            </div>
            <div
              ref={taskPreviewScrollRef}
              className="overflow-y-auto p-4 font-sans"
              style={{ maxHeight: '240px' }}
            >
              <MarkdownRenderer content={task.description || '*No instructions...*'} />
            </div>
          </div>
        </div>
      </div>

      {/* Scripts */}
      <div className="space-y-4">
        <Accordion type="multiple" className="w-full">
          <AccordionItem value="validation">
            <AccordionTrigger>
              {task.is_ctf ? 'CTF Flag (Validation)' : 'Validation Command (Bash)'}
            </AccordionTrigger>
            <AccordionContent>
              {task.is_ctf ? (
                <div className="pt-2">
                  <label htmlFor={`task-flag-${taskIndex}`} className="font-bold text-primary/70 uppercase tracking-widest mb-2 block">Expected Flag</label>
                  <Input 
                    id={`task-flag-${taskIndex}`}
                    value={task.ctf_flag || ''} 
                    onChange={(e) => updateTask(topicIndex, taskIndex, 'ctf_flag', e.target.value)} 
                    placeholder="e.g. ROOT{fl4g_h3r3}"
                    className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50" 
                  />
                  <p className="text-[10px] text-primary/70 mt-2 font-sans tracking-wide">
                    The user will see an input field to enter this flag. The task passes when they enter it correctly.
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-none border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                    <CodeMirror value={task.verify_command ?? ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'verify_command', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                  <p className="text-[10px] text-primary/70 mt-2 flex items-center gap-1.5 font-sans tracking-wide">
                    <span>Type</span>
                    <code className="text-emerald-500 font-bold bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20">apply-pass</code>
                    <span>or</span>
                    <code className="text-rose-500 font-bold bg-rose-500/10 px-1 py-0.5 rounded border border-rose-500/20">apply-fail</code>
                    <span>and press Enter to auto-complete the payload.</span>
                  </p>
                </>
              )}
            </AccordionContent>
          </AccordionItem>

          {task.has_setup && (
            <>
              <AccordionItem value="setup">
                <AccordionTrigger>Setup Script</AccordionTrigger>
                <AccordionContent>
                  <div className="rounded-none border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                    <CodeMirror value={task.setup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="cleanup">
                <AccordionTrigger>Cleanup Script</AccordionTrigger>
                <AccordionContent>
                  <div className="rounded-none border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                    <CodeMirror value={task.cleanup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </>
          )}
        </Accordion>

        <div className="flex flex-wrap items-center gap-6 px-1">
          <SwitchRoot
            checked={task.has_setup || false}
            onCheckedChange={(details) => updateTask(topicIndex, taskIndex, 'has_setup', details.checked)}
          >
            <SwitchControl>
              <SwitchThumb />
            </SwitchControl>
            <SwitchLabel>Require Lifecycle Scripts</SwitchLabel>
            <SwitchHiddenInput />
          </SwitchRoot>

          <SwitchRoot
            checked={task.is_ctf || false}
            onCheckedChange={(details) => updateTask(topicIndex, taskIndex, 'is_ctf', details.checked)}
          >
            <SwitchControl>
              <SwitchThumb />
            </SwitchControl>
            <SwitchLabel>Capture The Flag (CTF) Mode</SwitchLabel>
            <SwitchHiddenInput />
          </SwitchRoot>
        </div>
      </div>
    </div>
  );
}