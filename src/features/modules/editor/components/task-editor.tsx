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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    <Card className="relative mb-6 shadow-sm border-primary/20 bg-background/50">
      <CardContent className="p-6">
        {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-primary/10">
        <div className="flex items-center gap-3">
          <span className="font-bold text-foreground uppercase tracking-widest">TASK {taskIndex + 1}</span>
          <Badge variant="outline" className="font-mono text-xs text-muted-foreground bg-background/50 border-primary/20" title="Task IDs are auto-generated and immutable">
            {task.id}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button onClick={() => moveTask(topicIndex, taskIndex, 'up')} disabled={taskIndex === 0} variant="ghost" size="icon">
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button onClick={() => moveTask(topicIndex, taskIndex, 'down')} disabled={taskIndex === totalTasks - 1} variant="ghost" size="icon">
            <ChevronDown className="w-4 h-4" />
          </Button>
          <div className="w-[1px] h-4 bg-primary/30 mx-1" />
          <Button onClick={() => removeTask(topicIndex, taskIndex)} variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Title & XP */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div>
          <label htmlFor={`task-title-${taskIndex}`} className="text-xs font-bold text-foreground/70 mb-2 block">UI Label (Title)</label>
          <Input id={`task-title-${taskIndex}`} value={task.title} onChange={(e) => updateTask(topicIndex, taskIndex, 'title', e.target.value)} />
        </div>
        <div>
          <label htmlFor={`task-xp-${taskIndex}`} className="text-xs font-bold text-foreground/70 mb-2 block">XP Reward</label>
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

      {/* Description — Tabbed Edit + Live Preview */}
      <div className="mb-6">
        <Tabs defaultValue="editor" className="w-full">
          <div className="flex justify-between items-center mb-2">
            <div className="font-bold text-primary/70 uppercase tracking-widest block">Instructions (Markdown)</div>
            <TabsList className="bg-background/50 border border-primary/20">
              <TabsTrigger value="editor">Editor</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="editor" className="mt-0">
            <div className="border border-primary/20 bg-[#0a0e17]">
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
          </TabsContent>

          <TabsContent value="preview" className="mt-0">
            <div className="border border-primary/20 bg-[#060a12] p-4 font-sans min-h-[200px]">
              <MarkdownRenderer content={task.description || '*No instructions...*'} />
            </div>
          </TabsContent>
        </Tabs>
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
            <AccordionItem value="lifecycle">
              <AccordionTrigger>Lifecycle Scripts (Setup & Cleanup)</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-2">
                  <div>
                    <label className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Setup Script</label>
                    <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                      <CodeMirror value={task.setup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Cleanup Script</label>
                    <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                      <CodeMirror value={task.cleanup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[100px]" />
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>

        <div className="flex flex-wrap items-center gap-6 px-1 mt-6">
          <div className="flex items-center space-x-2">
            <Checkbox
              id={`setup-toggle-${taskIndex}`}
              checked={task.has_setup || false}
              onCheckedChange={(checked) => updateTask(topicIndex, taskIndex, 'has_setup', checked === true)}
            />
            <label htmlFor={`setup-toggle-${taskIndex}`} className="text-sm font-medium leading-none cursor-pointer">Require Lifecycle Scripts</label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id={`ctf-toggle-${taskIndex}`}
              checked={task.is_ctf || false}
              onCheckedChange={(checked) => updateTask(topicIndex, taskIndex, 'is_ctf', checked === true)}
            />
            <label htmlFor={`ctf-toggle-${taskIndex}`} className="text-sm font-medium leading-none cursor-pointer">Capture The Flag (CTF) Mode</label>
          </div>
        </div>
      </div>
      </CardContent>
    </Card>
  );
}