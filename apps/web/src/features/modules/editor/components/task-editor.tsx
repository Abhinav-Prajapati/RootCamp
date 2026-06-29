/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */

import CodeMirror from '@uiw/react-codemirror';
import { Activity, Loader2, Power, Play } from 'lucide-react';

import { EDITOR_DEBOUNCE_MS } from '@/config';
import { MarkdownEditor } from '@/features/builder/components/markdown-editor';
import { useState, useRef } from 'react';

import { toast } from 'sonner';
import { Button } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { Terminal } from '@/components/ui/animated-terminal';
import { TerminalPanel } from '@/features/modules/lab/components/terminal-panel';
import { useEmulatorStore } from '@/features/emulator/store';
import { useTaskRunner } from '@/features/grader/use-task-runner';
import { useGrader } from '@/features/grader/use-grader';

import type { Task } from '../../types';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { useTaskEditor } from '../hooks/useTaskEditor';
import { TaskSettingsPanel } from './task-settings-panel';

interface TaskEditorProps {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  totalTasks: number;
  allModuleTaskIds: string[];
  updateTask: <K extends keyof Task>(topicIndex: number, taskIndex: number, field: K, value: Task[K]) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
}

type TabKey = 'markdown' | 'setup' | 'eval' | 'cleanup';

export function TaskEditor({ 
  task, topicIndex, taskIndex, allModuleTaskIds, 
  updateTask, removeTask
}: TaskEditorProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('markdown');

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

  const { isRunning, isStarting, start: startEmulator, stop: stopEmulator, downloadProgress, stats: termStats } = useEmulatorStore();
  const { runSetup, runCleanup, runTest } = useTaskRunner();
  const handleTerminalToggle = () => isRunning ? stopEmulator() : startEmulator();

  useGrader((result) => {
    if (result.id === task.id) {
      if (result.status === 'passed') {
        toast.success(`Evaluation Passed!`, { description: `The script successfully validated the task.` });
      } else {
        toast.error(`Evaluation Failed`, { description: `The script did not pass the validation criteria.` });
      }
    }
  });

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Top Split: Split Content (Tabs + Editor) */}
      <div className="flex flex-1 min-h-0 bg-background overflow-hidden">
        {/* Inner Left Sidebar (Tabs + Task Settings) */}
        <div className="w-64 shrink-0 border-r border-border/50 flex flex-col bg-sidebar/30">
          <div className="flex flex-col gap-1 p-3 overflow-y-auto w-full h-full">
            <Button 
              variant={activeTab === 'markdown' ? 'secondary' : 'ghost'} 
              className="justify-start font-medium h-9 px-3 w-full" 
              onClick={() => setActiveTab('markdown')}
            >
              Task markdown
            </Button>
            
            <div className="flex items-center w-full relative group">
              <Button 
                variant={activeTab === 'setup' ? 'secondary' : 'ghost'} 
                className={`justify-start font-medium h-9 px-3 w-full ${task.hasSetup ? 'pr-9' : ''}`}
                onClick={() => setActiveTab('setup')}
              >
                Setup script
              </Button>
              {task.hasSetup && (
                <Button 
                  size="icon" 
                  variant="ghost" 
                  onClick={(e) => { e.stopPropagation(); runSetup(task); toast("Setup script executed in terminal"); }} 
                  disabled={!isRunning} 
                  className="absolute right-1 top-1 h-7 w-7 text-muted-foreground hover:text-foreground"
                  title="Run Setup"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </Button>
              )}
            </div>

            <div className="flex items-center w-full relative group">
              <Button 
                variant={activeTab === 'eval' ? 'secondary' : 'ghost'} 
                className={`justify-start font-medium h-9 px-3 w-full ${!task.isCtf ? 'pr-9' : ''}`}
                onClick={() => setActiveTab('eval')}
              >
                Evaluate script/ctf
              </Button>
              {!task.isCtf && (
                <Button 
                  size="icon" 
                  variant="ghost" 
                  onClick={(e) => { e.stopPropagation(); runTest(task); toast("Eval script executed in terminal"); }} 
                  disabled={!isRunning} 
                  className="absolute right-1 top-1 h-7 w-7 text-muted-foreground hover:text-foreground"
                  title="Run Eval"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </Button>
              )}
            </div>

            <div className="flex items-center w-full relative group">
              <Button 
                variant={activeTab === 'cleanup' ? 'secondary' : 'ghost'} 
                className={`justify-start font-medium h-9 px-3 w-full ${task.hasSetup ? 'pr-9' : ''}`}
                onClick={() => setActiveTab('cleanup')}
              >
                Cleanup script
              </Button>
              {task.hasSetup && (
                <Button 
                  size="icon" 
                  variant="ghost" 
                  onClick={(e) => { e.stopPropagation(); runCleanup(task); toast("Cleanup script executed in terminal"); }} 
                  disabled={!isRunning} 
                  className="absolute right-1 top-1 h-7 w-7 text-muted-foreground hover:text-foreground"
                  title="Run Cleanup"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </Button>
              )}
            </div>
            
            <div className="mt-4 border-t border-border/50 -mx-3">
              <Accordion type="single" collapsible defaultValue="task-settings" className="w-full">
                <TaskSettingsPanel
                  task={task}
                  topicIndex={topicIndex}
                  taskIndex={taskIndex}
                  updateTask={updateTask}
                  removeTask={removeTask}
                />
              </Accordion>
            </div>
          </div>
        </div>

        {/* Inner Right Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative">
          {activeTab === 'markdown' && (
            <div className="flex-1 flex flex-col h-full w-full">
              <MarkdownEditor
                contentString={localDesc}
                onChange={handleDescChange}
                title={task.title || "Task"}
              />
            </div>
          )}

          {activeTab === 'setup' && (
            <div className="flex-1 flex flex-col h-full w-full">
              {!task.hasSetup && (
                <div className="text-xs text-muted-foreground px-4 py-2 bg-muted/20 border-b border-border/50 shrink-0">
                  Note: "Require Lifecycle Scripts" is disabled in Task Settings. Enable it to run this script automatically during the lab.
                </div>
              )}
              <div className="flex-1 overflow-hidden bg-[#0a0a0a]">
                <CodeMirror height="100%" value={task.setupScript || '#!/bin/bash\n\n# Write your setup script here...\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'setupScript', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full h-full" />
              </div>
            </div>
          )}

          {activeTab === 'eval' && (
            <div className="flex-1 flex flex-col h-full w-full">
              {task.isCtf ? (
                <div className="text-muted-foreground text-sm p-4 bg-muted/20 border-b border-border/50 shrink-0">
                  CTF Flag validation is active. The flag is configured in the Task Settings panel.
                </div>
              ) : (
                <div className="text-[11px] text-muted-foreground px-4 py-2 bg-muted/20 border-b border-border/50 flex items-center gap-1.5 font-sans tracking-wide shrink-0">
                  <span>Type</span>
                  <code className="text-emerald-500 font-bold bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20">apply-pass</code>
                  <span>or</span>
                  <code className="text-rose-500 font-bold bg-rose-500/10 px-1 py-0.5 rounded border border-rose-500/20">apply-fail</code>
                  <span>and press Enter to auto-complete the payload.</span>
                </div>
              )}
              {!task.isCtf && (
                <div className="flex-1 overflow-hidden bg-[#0a0a0a]">
                  <CodeMirror height="100%" value={task.verifyCommand || '#!/bin/bash\n\n# Write your eval script here...\n# Type apply-pass or apply-fail to auto-complete payload\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'verifyCommand', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full h-full" />
                </div>
              )}
            </div>
          )}

          {activeTab === 'cleanup' && (
            <div className="flex-1 flex flex-col h-full w-full">
              {!task.hasSetup && (
                <div className="text-xs text-muted-foreground px-4 py-2 bg-muted/20 border-b border-border/50 shrink-0">
                  Note: "Require Lifecycle Scripts" is disabled in Task Settings. Enable it to run this script automatically during the lab.
                </div>
              )}
              <div className="flex-1 overflow-hidden bg-[#0a0a0a]">
                <CodeMirror height="100%" value={task.cleanupScript || '#!/bin/bash\n\n# Write your cleanup script here...\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'cleanupScript', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full h-full" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Split: Terminal */}
      <div className="h-[35%] min-h-[250px] shrink-0 border-t border-border/50 bg-black flex flex-col relative z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <Terminal
          className="w-full h-full rounded-none border-none flex flex-col"
          sequence={false}
          asPre={false}
          startOnView={false}
          title={<span className="text-xs font-mono text-muted-foreground tracking-wider">Terminal</span>}
          action={
            <div className="flex items-center gap-3">
              {isRunning && termStats?.speed && import.meta.env.DEV && (
                <div className="text-xs font-mono text-muted-foreground flex items-center gap-1.5 bg-muted/30 px-2 py-0.5 rounded border border-border/20">
                  <Activity className="w-3 h-3" />
                  {termStats.speed} mIPS
                </div>
              )}
              <Button variant={isRunning ? 'destructive' : 'default'} size="sm" onClick={handleTerminalToggle} disabled={isStarting} className={`h-6 text-xs px-2 shadow-md ${!isRunning ? 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white border-0' : ''}`}>
                {isStarting ? (
                  <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Starting...</>
                ) : (
                  <><Power className="w-3 h-3 mr-1" /> {isRunning ? 'Disconnect' : 'Connect'}</>
                )}
              </Button>
              <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-muted-foreground/40'}`} />
            </div>
          }
        >
          {downloadProgress && downloadProgress.phase !== 'done' && (
            <div className="shrink-0 px-4 py-2 bg-muted/20 border-b border-border/30">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-mono text-muted-foreground tracking-wide">
                  {downloadProgress?.phase === 'decompressing' ? 'Decompressing state…' : `Downloading state… ${downloadProgress?.percent ?? 0}%`}
                </span>
                {downloadProgress?.phase === 'decompressing' && (
                  <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin" />
                )}
              </div>
              <div className="w-full h-1.5 bg-muted/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-foreground/80 rounded-full transition-all duration-200 ease-out"
                  style={{ width: downloadProgress?.phase === 'decompressing' ? '100%' : `${downloadProgress?.percent ?? 0}%` }}
                />
              </div>
            </div>
          )}
          
          <div className="flex-1 relative overflow-hidden p-2 min-h-0 bg-black"><TerminalPanel /></div>
        </Terminal>
      </div>
    </div>
  );
}