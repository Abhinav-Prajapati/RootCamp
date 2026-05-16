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
    <div className={`p-5 rounded-xl bg-background border shadow-sm transition-colors ${isDuplicateId ? 'border-destructive/50 shadow-destructive/10' : 'border-border'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-border">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Task {taskIndex + 1}</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => moveTask(topicIndex, taskIndex, 'up')} disabled={taskIndex === 0} className="h-6 w-6 text-muted-foreground"><ChevronUp className="w-3 h-3" /></Button>
          <Button variant="ghost" size="icon" onClick={() => moveTask(topicIndex, taskIndex, 'down')} disabled={taskIndex === totalTasks - 1} className="h-6 w-6 text-muted-foreground"><ChevronDown className="w-3 h-3" /></Button>
          <div className="w-[1px] h-4 bg-border mx-1" />
          <Button variant="ghost" size="icon" onClick={() => removeTask(topicIndex, taskIndex)} className="h-6 w-6 text-muted-foreground hover:text-destructive"><Trash2 className="w-3 h-3" /></Button>
        </div>
      </div>

      {/* ID & Title */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">System ID</label>
          <Input value={task.id} onChange={(e) => handleTaskIdChange(e.target.value)} className={`bg-muted/50 border font-mono text-xs ${isDuplicateId ? 'border-destructive focus-visible:ring-destructive' : 'border-border'}`} />
          {isDuplicateId && (<p className="text-[10px] text-destructive mt-1.5 flex items-center gap-1 font-medium"><AlertCircle className="w-3 h-3" /> Warning: This ID already exists in the module!</p>)}
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">UI Label (Title)</label>
          <Input value={task.title} onChange={(e) => updateTask(topicIndex, taskIndex, 'title', e.target.value)} className="bg-background border-border" />
        </div>
      </div>

      {/* Description */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest block">Instructions (Markdown)</label>
          <Button variant="ghost" size="sm" onClick={togglePreviewMode} className="h-6 text-[10px] text-muted-foreground">{previewMode ? 'Edit' : 'Preview'}</Button>
        </div>
        {previewMode ? (
          <div className="bg-muted/30 border border-border rounded-md p-4 min-h-[100px] text-sm text-foreground"><MarkdownRenderer content={task.description || '*No instructions...*'} /></div>
        ) : (
          <Textarea value={task.description ?? ''} onChange={(e) => updateTask(topicIndex, taskIndex, 'description', e.target.value)} className="bg-background border-border min-h-[100px] text-sm" />
        )}
      </div>

      {/* Scripts */}
      <div className="space-y-4">
        <AccordionRoot multiple className="w-full border border-border rounded-md bg-muted/10 overflow-hidden">
          <AccordionItem value="validation" className={task.has_setup ? "border-b border-border" : "border-b-0"}>
            <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">Validation Command (Bash)</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="rounded-md border border-border overflow-hidden bg-[#0d1117]">
                <CodeMirror value={task.verify_command ?? ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'verify_command', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
              </div>
              <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1.5">
                <span>Type</span>
                <code className="text-emerald-500 font-bold bg-emerald-500/10 px-1 py-0.5 rounded">apply-pass</code>
                <span>or</span>
                <code className="text-rose-500 font-bold bg-rose-500/10 px-1 py-0.5 rounded">apply-fail</code>
                <span>and press Enter to auto-complete the payload.</span>
              </p>
            </AccordionContent>
          </AccordionItem>

          {task.has_setup && (
            <>
              <AccordionItem value="setup" className="border-b border-border">
                <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">Setup Script</AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="rounded-md border border-border overflow-hidden bg-[#0d1117]">
                    <CodeMirror value={task.setup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="cleanup" className="border-b-0">
                <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">Cleanup Script</AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="rounded-md border border-border overflow-hidden bg-[#0d1117]">
                    <CodeMirror value={task.cleanup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </>
          )}
        </AccordionRoot>

        <div className="flex items-center gap-2 px-1">
          <input type="checkbox" checked={task.has_setup || false} onChange={(e) => updateTask(topicIndex, taskIndex, 'has_setup', e.target.checked)} className="rounded border-border bg-background text-foreground w-3.5 h-3.5 cursor-pointer accent-emerald-500" id={`setup-check-${task.id}`} />
          <label htmlFor={`setup-check-${task.id}`} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest cursor-pointer select-none">Require Lifecycle Scripts</label>
        </div>
      </div>
    </div>
  );
}