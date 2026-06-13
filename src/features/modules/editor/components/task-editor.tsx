/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */

import CodeMirror from '@uiw/react-codemirror';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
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
      <CardContent className="px-6 py-4">
        {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-primary/10">
        <div className="flex items-center gap-3">
          <span className="font-bold text-foreground uppercase tracking-widest">{task.title || `TASK ${taskIndex + 1}`}</span>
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
          <div className="w-[1px] h-4 bg-primary/30 mx-2" />
          <Button onClick={() => removeTask(topicIndex, taskIndex)} variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 px-2 font-bold tracking-widest text-[10px]">
            <Trash2 className="w-4 h-4 mr-1.5" /> DELETE TASK
          </Button>
        </div>
      </div>

      {/* Main Task Tabs */}
      <Tabs defaultValue="task-content" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="task-content">Task Content</TabsTrigger>
          <TabsTrigger value="validation">{task.is_ctf ? 'CTF Validation' : 'Eval Script'}</TabsTrigger>
          {task.has_setup && <TabsTrigger value="setup">Setup Script</TabsTrigger>}
          {task.has_setup && <TabsTrigger value="cleanup">Cleanup Script</TabsTrigger>}
        </TabsList>

        <TabsContent value="task-content" className="mt-0">
          {/* Title & XP */}
          <div className="grid grid-cols-2 gap-8 mb-5 mt-2">
            <div className="flex items-center gap-3">
              <label htmlFor={`task-title-${taskIndex}`} className="text-xs font-bold text-foreground/70 whitespace-nowrap">UI Label (Title)</label>
              <Input id={`task-title-${taskIndex}`} value={task.title} onChange={(e) => updateTask(topicIndex, taskIndex, 'title', e.target.value)} className="h-8" />
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor={`task-xp-${taskIndex}`} className="text-xs font-bold text-foreground/70 whitespace-nowrap">XP Reward</label>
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
                className="h-8"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 px-1 mb-6 pb-5 border-b border-primary/10">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={`setup-toggle-${taskIndex}`}
                checked={task.has_setup || false}
                onCheckedChange={(checked) => updateTask(topicIndex, taskIndex, 'has_setup', checked === true)}
              />
              <label htmlFor={`setup-toggle-${taskIndex}`} className="text-sm font-medium leading-none cursor-pointer text-foreground/80">Require Lifecycle Scripts</label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id={`ctf-toggle-${taskIndex}`}
                checked={task.is_ctf || false}
                onCheckedChange={(checked) => updateTask(topicIndex, taskIndex, 'is_ctf', checked === true)}
              />
              <label htmlFor={`ctf-toggle-${taskIndex}`} className="text-sm font-medium leading-none cursor-pointer text-foreground/80">Capture The Flag (CTF) Mode</label>
            </div>
          </div>

          {/* Description — Tabbed Edit + Live Preview */}
          <div className="mb-6">
            <Tabs defaultValue="editor" className="w-full">
              <div className="flex justify-between items-center mb-2">
                <div className="text-xs font-bold text-foreground/70 block">Instructions (Markdown)</div>
                <TabsList className="h-8">
                  <TabsTrigger value="editor" className="text-xs">Edit</TabsTrigger>
                  <TabsTrigger value="preview" className="text-xs">Preview</TabsTrigger>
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
                    style={{ fontSize: '14px', fontFamily: '"JetBrains Mono", monospace' }}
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
        </TabsContent>

        <TabsContent value="validation" className="mt-0 pt-2 space-y-4">
          {task.is_ctf ? (
            <div>
              <div className="flex items-center gap-3 max-w-xl">
                <label htmlFor={`task-flag-${taskIndex}`} className="text-xs font-bold text-foreground/70 whitespace-nowrap">Expected CTF Flag</label>
                <Input 
                  id={`task-flag-${taskIndex}`}
                  value={task.ctf_flag || ''} 
                  onChange={(e) => updateTask(topicIndex, taskIndex, 'ctf_flag', e.target.value)} 
                  placeholder="e.g. ROOT{fl4g_h3r3}"
                  className="h-8"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-2 font-sans tracking-wide">
                The user will see an input field to enter this flag. The task passes when they enter it correctly.
              </p>
            </div>
          ) : (
            <>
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
            </>
          )}
        </TabsContent>

        {task.has_setup && (
          <TabsContent value="setup" className="mt-0 pt-2 space-y-4">
            <div>
              <label className="text-xs font-bold text-foreground/70 mb-2 block">Setup Script (Bash)</label>
              <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                <CodeMirror value={task.setup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[150px]" />
              </div>
            </div>
          </TabsContent>
        )}

        {task.has_setup && (
          <TabsContent value="cleanup" className="mt-0 pt-2 space-y-4">
            <div>
              <label className="text-xs font-bold text-foreground/70 mb-2 block">Cleanup Script (Bash)</label>
              <div className="rounded-md border border-primary/30 overflow-hidden bg-[#0a0a0a] shadow-inner">
                <CodeMirror value={task.cleanup_script || ''} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanup_script', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="min-h-[150px]" />
              </div>
            </div>
          </TabsContent>
        )}
      </Tabs>
      </CardContent>
    </Card>
  );
}