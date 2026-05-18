/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */

import { ChevronUp, ChevronDown, Trash2, AlertCircle } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AccordionRoot, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import CodeMirror from '@uiw/react-codemirror';
import { useTaskEditor } from '../hooks/useTaskEditor';
import type { Task } from '../../types';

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
    previewMode, togglePreviewMode, isDuplicateId, handleTaskIdChange, editorExtensions,
  } = useTaskEditor({ task, topicIndex, taskIndex, allModuleTaskIds, updateTask });

  return (
    <div className={`p-6 rounded-none bg-background/50 border shadow-sm transition-colors font-orbitron relative ${isDuplicateId ? 'border-destructive shadow-[0_0_10px_rgba(220,38,38,0.2)]' : 'border-primary/30 shadow-[0_0_10px_rgba(var(--color-primary),0.05)]'}`}>
      {/* Decorative top-left accent */}
      <div className={`absolute top-0 left-0 w-8 h-[1px] ${isDuplicateId ? 'bg-destructive' : 'bg-primary'}`} />
      <div className={`absolute top-0 left-0 w-[1px] h-8 ${isDuplicateId ? 'bg-destructive' : 'bg-primary'}`} />

      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-primary/20">
        <span className="text-xs font-bold text-primary/80 uppercase tracking-[0.2em]">TASK {taskIndex + 1}</span>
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
          <label className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">System ID</label>
          <Input value={task.id} onChange={(e) => handleTaskIdChange(e.target.value)} className={`bg-background/50 font-mono text-sm rounded-none tracking-wider ${isDuplicateId ? 'border-destructive focus-visible:ring-destructive/50' : 'border-primary/30 focus-visible:ring-primary/50'}`} />
          {isDuplicateId && (<p className="text-xs text-destructive mt-1.5 flex items-center gap-1 font-bold tracking-widest"><AlertCircle className="w-3 h-3" /> DUPLICATE ID!</p>)}
        </div>
        <div>
          <label className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">UI Label (Title)</label>
          <Input value={task.title} onChange={(e) => updateTask(topicIndex, taskIndex, 'title', e.target.value)} className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50" />
        </div>
        <div>
          <label className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">XP Reward</label>
          <Input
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

      {/* Description */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-xs font-bold text-primary/70 uppercase tracking-widest block">Instructions (Markdown)</label>
          <Button onClick={togglePreviewMode} variant="secondary" shape="simple">
            {previewMode ? 'EDIT' : 'PREVIEW'}
          </Button>
        </div>
        {previewMode ? (
          <div className="bg-primary/5 border border-primary/20 rounded-none p-4 min-h-[100px] text-sm text-foreground font-sans"><MarkdownRenderer content={task.description || '*No instructions...*'} /></div>
        ) : (
          <Textarea value={task.description ?? ''} onChange={(e) => updateTask(topicIndex, taskIndex, 'description', e.target.value)} className="bg-background/50 border-primary/30 rounded-none min-h-[100px] text-sm focus-visible:ring-primary/50 shadow-inner" />
        )}
      </div>

      {/* Scripts */}
      <div className="space-y-4">
        <AccordionRoot multiple className="w-full border border-primary/30 rounded-none bg-background/50 overflow-hidden font-orbitron">
          <AccordionItem value="validation" className={task.has_setup ? "border-b border-primary/30" : "border-b-0"}>
            <AccordionTrigger className="px-4 py-3 text-xs font-bold text-primary uppercase tracking-[0.2em] hover:bg-primary/10 transition-colors">Validation Command (Bash)</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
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
            </AccordionContent>
          </AccordionItem>

          {task.has_setup && (
            <>
              <AccordionItem value="setup" className="border-b border-primary/30">
                <AccordionTrigger className="px-4 py-3 text-xs font-bold text-primary uppercase tracking-[0.2em] hover:bg-primary/10 transition-colors">Setup Script</AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="rounded-none border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                    <CodeMirror value={task.setup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="cleanup" className="border-b-0">
                <AccordionTrigger className="px-4 py-3 text-xs font-bold text-primary uppercase tracking-[0.2em] hover:bg-primary/10 transition-colors">Cleanup Script</AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="rounded-none border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                    <CodeMirror value={task.cleanup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </>
          )}
        </AccordionRoot>

        <div className="flex items-center gap-2 px-1">
          <input type="checkbox" checked={task.has_setup || false} onChange={(e) => updateTask(topicIndex, taskIndex, 'has_setup', e.target.checked)} className="rounded-sm border-primary/50 bg-background/50 text-primary w-3.5 h-3.5 cursor-pointer accent-primary" id={`setup-check-${task.id}`} />
          <label htmlFor={`setup-check-${task.id}`} className="text-[10px] font-bold text-primary/70 uppercase tracking-widest cursor-pointer select-none">Require Lifecycle Scripts</label>
        </div>
      </div>
    </div>
  );
}