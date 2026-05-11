/**
 * @file TaskEditor.tsx
 * @description Sub-component for ModuleEditor. Handles the editing of a single task
 * within a topic, including its metadata (ID, title), instructions (Markdown with live preview),
 */

import { useState } from 'react';
import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import type { Task } from '@/lib/types';

interface TaskEditorProps {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  totalTasks: number;
  updateTask: (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
}

export function TaskEditor({ task, topicIndex, taskIndex, totalTasks, updateTask, removeTask, moveTask }: TaskEditorProps) {
  // Automatically set to preview mode if there is existing description text
  const [previewMode, setPreviewMode] = useState(() => {
    return Boolean(task.description && task.description.trim().length > 0);
  });

  return (
    <div className="p-5 rounded-xl bg-background border border-border shadow-sm">
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-border">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Task {taskIndex + 1}</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => moveTask(topicIndex, taskIndex, 'up')} disabled={taskIndex === 0} className="h-6 w-6 text-muted-foreground">
            <ChevronUp className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => moveTask(topicIndex, taskIndex, 'down')} disabled={taskIndex === totalTasks - 1} className="h-6 w-6 text-muted-foreground">
            <ChevronDown className="w-3 h-3" />
          </Button>
          <div className="w-[1px] h-4 bg-border mx-1" />
          <Button variant="ghost" size="icon" onClick={() => removeTask(topicIndex, taskIndex)} className="h-6 w-6 text-muted-foreground hover:text-destructive">
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">System ID</label>
          <Input
            value={task.id}
            onChange={(e) => updateTask(topicIndex, taskIndex, 'id', e.target.value)}
            className="bg-muted/50 border-border font-mono text-xs"
          />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">UI Label</label>
          <Input
            value={task.title}
            onChange={(e) => updateTask(topicIndex, taskIndex, 'title', e.target.value)}
            className="bg-background border-border"
          />
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest block">Instructions (Markdown)</label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPreviewMode(!previewMode)}
            className="h-6 text-[10px] text-muted-foreground"
          >
            {previewMode ? 'Edit' : 'Preview'}
          </Button>
        </div>

        {previewMode ? (
          <div className="bg-muted/30 border border-border rounded-md p-4 min-h-[100px] text-sm text-foreground">
            <MarkdownRenderer content={task.description || '*No instructions...*'} />
          </div>
        ) : (
          <Textarea
            value={task.description}
            onChange={(e) => updateTask(topicIndex, taskIndex, 'description', e.target.value)}
            className="bg-background border-border min-h-[100px] text-sm"
          />
        )}
      </div>

      {/* Script Accordion Area */}
      <div className="space-y-4">
        <Accordion type="multiple" className="w-full border border-border rounded-md bg-muted/10 overflow-hidden">

          {/* Validation Command Tab */}
          <AccordionItem value="validation" className={task.has_setup ? "border-b border-border" : "border-b-0"}>
            <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">
              Validation Command (Bash)
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <Textarea
                value={task.verify_command}
                onChange={(e) => updateTask(topicIndex, taskIndex, 'verify_command', e.target.value)}
                className="bg-[#0a0a0a] border-border text-emerald-400 font-mono text-xs min-h-[100px]"
              />
              <p className="text-[10px] text-muted-foreground mt-2">
                Grader injection requires: <code className="text-emerald-500 bg-emerald-500/10 px-1 py-0.5 rounded">@@GRADER@@&#123;"id":"{task.id}","status":"passed"&#125;</code>
              </p>
            </AccordionContent>
          </AccordionItem>

          {/* Setup / Cleanup Tabs (Conditionally Rendered as Top/Bottom items) */}
          {task.has_setup && (
            <>
              <AccordionItem value="setup" className="border-b border-border">
                <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">
                  Setup Script
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <Textarea
                    value={task.setup_script || ''}
                    onChange={(e) => updateTask(topicIndex, taskIndex, 'setup_script', e.target.value)}
                    className="bg-[#0a0a0a] border-border text-muted-foreground font-mono text-xs min-h-[100px]"
                    placeholder="# Runs before validation"
                  />
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="cleanup" className="border-b-0">
                <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">
                  Cleanup Script
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <Textarea
                    value={task.cleanup_script || ''}
                    onChange={(e) => updateTask(topicIndex, taskIndex, 'cleanup_script', e.target.value)}
                    className="bg-[#0a0a0a] border-border text-muted-foreground font-mono text-xs min-h-[100px]"
                    placeholder="# Runs on pass"
                  />
                </AccordionContent>
              </AccordionItem>
            </>
          )}
        </Accordion>

        {/* Lifecycle Toggle */}
        <div className="flex items-center gap-2 px-1">
          <input
            type="checkbox"
            checked={task.has_setup || false}
            onChange={(e) => updateTask(topicIndex, taskIndex, 'has_setup', e.target.checked)}
            className="rounded border-border bg-background text-foreground w-3.5 h-3.5 cursor-pointer accent-emerald-500"
            id={`setup-check-${task.id}`}
          />
          <label htmlFor={`setup-check-${task.id}`} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest cursor-pointer select-none">
            Require Lifecycle Scripts
          </label>
        </div>
      </div>
    </div>
  );
}