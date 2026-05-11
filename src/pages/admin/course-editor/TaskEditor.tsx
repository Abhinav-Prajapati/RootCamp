/**
 * @file TaskEditor.tsx
 * @description Sub-component for ModuleEditor. Handles the editing of a single task
 * within a topic. Uses CodeMirror for professional Bash script editing with auto-complete.
 */

import { useState } from 'react';
import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import type { Task } from '@/lib/types';

// CodeMirror Imports
import CodeMirror from '@uiw/react-codemirror';
import { autocompletion, CompletionContext } from '@codemirror/autocomplete';
import { StreamLanguage } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';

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
  const [previewMode, setPreviewMode] = useState(() => {
    return Boolean(task.description && task.description.trim().length > 0);
  });

  // Custom Auto-Complete Logic for Bash and Grader Injection
  const customCompletions = (context: CompletionContext) => {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) return null;

    return {
      from: word.from,
      options: [
        {
          label: "grader",
          type: "keyword",
          detail: "Inject Grader Payload",
          apply: `echo '@@GRADER@@{"id":"${task.id}","status":"passed"}'\n`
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

  // Reusable extension array for all 3 CodeMirror instances
  const editorExtensions = [
    StreamLanguage.define(shell),
    autocompletion({ override: [customCompletions] })
  ];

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
            value={task.description ?? ''}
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

              <div className="rounded-md border border-border overflow-hidden bg-[#0d1117]">
                <CodeMirror
                  value={task.verify_command ?? ''}
                  theme="dark"
                  extensions={editorExtensions}
                  onChange={(value) => updateTask(topicIndex, taskIndex, 'verify_command', value)}
                  basicSetup={{
                    lineNumbers: true,
                    foldGutter: false,
                    highlightActiveLine: true,
                  }}
                  style={{ fontSize: '13px', fontFamily: 'monospace' }}
                  className="min-h-[100px]"
                />
              </div>

              <p className="text-[10px] text-muted-foreground mt-2 flex items-center justify-between">
                <span>Type <code className="text-emerald-500 font-bold bg-emerald-500/10 px-1 py-0.5 rounded">grader</code> and press Enter to auto-complete the payload.</span>
              </p>
            </AccordionContent>
          </AccordionItem>

          {/* Setup / Cleanup Tabs */}
          {task.has_setup && (
            <>
              <AccordionItem value="setup" className="border-b border-border">
                <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">
                  Setup Script
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="rounded-md border border-border overflow-hidden bg-[#0d1117]">
                    <CodeMirror
                      value={task.setup_script || ''}
                      theme="dark"
                      extensions={editorExtensions}
                      onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)}
                      basicSetup={{
                        lineNumbers: true,
                        foldGutter: false,
                        highlightActiveLine: true,
                      }}
                      style={{ fontSize: '13px', fontFamily: 'monospace' }}
                      className="min-h-[100px]"
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="cleanup" className="border-b-0">
                <AccordionTrigger className="px-4 py-3 text-[11px] font-semibold text-foreground uppercase tracking-widest hover:bg-muted/50 transition-colors">
                  Cleanup Script
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="rounded-md border border-border overflow-hidden bg-[#0d1117]">
                    <CodeMirror
                      value={task.cleanup_script || ''}
                      theme="dark"
                      extensions={editorExtensions}
                      onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)}
                      basicSetup={{
                        lineNumbers: true,
                        foldGutter: false,
                        highlightActiveLine: true,
                      }}
                      style={{ fontSize: '13px', fontFamily: 'monospace' }}
                      className="min-h-[100px]"
                    />
                  </div>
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