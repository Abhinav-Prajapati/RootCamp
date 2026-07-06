/**
 * @file TaskEditor.tsx
 * @description Pure view layer for editing a single task.
 * All logic is delegated to useTaskEditor hook.
 */

import CodeMirror from '@uiw/react-codemirror';
import { Activity, ArrowDown,ArrowUp, Loader2, Play, Plus, Power, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Accordion } from "@/components/ui/accordion";
import { Terminal } from '@/components/ui/animated-terminal';
import { Button } from "@/components/ui/button";
import { MarkdownEditor } from '@/features/builder/components/markdown-editor';
import { TerminalPanel } from '@/features/modules/lab/components/terminal-panel';

import type { Task } from '../../types';
import { useTaskEditor } from '../hooks/useTaskEditor';
import { TaskJsonImporterModal } from './task-json-importer';
import { TaskSettingsPanel } from './task-settings-panel';

interface TaskEditorProps {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  totalTasks: number;
  allModuleTaskIds: string[];
  updateTask: <K extends keyof Task>(topicIndex: number, taskIndex: number, field: K, value: Task[K]) => void;
  updateTaskFields?: (topicIndex: number, taskIndex: number, fields: Partial<Task>) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
}

type TabKey = 'markdown' | 'setup' | 'eval' | 'cleanup' | 'solution' | 'hints';

export function TaskEditor({
  task, topicIndex, taskIndex, allModuleTaskIds,
  updateTask, updateTaskFields, removeTask,
}: TaskEditorProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('markdown');

  const {
    editorExtensions,
    localDesc,
    handleDescChange,
    isRunning,
    isStarting,
    handleTerminalToggle,
    downloadProgress,
    termStats,
    handleRunSetup,
    handleRunCleanup,
    handleRunTest,
    handleRunSolution,
  } = useTaskEditor({ task, topicIndex, taskIndex, allModuleTaskIds, updateTask });

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Top Split: Script tabs + editor */}
      <div className="flex flex-1 min-h-0 bg-background overflow-hidden">
        {/* Inner Left Sidebar: tab nav + task settings */}
        <div className="w-64 shrink-0 border-r border-border/50 flex flex-col bg-sidebar/30">
          <div className="flex flex-col gap-1 p-3 overflow-y-auto w-full h-full">
            <div className="mb-2">
              <TaskJsonImporterModal
                task={task}
                topicIndex={topicIndex}
                taskIndex={taskIndex}
                updateTaskFields={updateTaskFields}
              />
            </div>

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
                  onClick={(e) => { e.stopPropagation(); handleRunSetup(); }}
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
                  onClick={(e) => { e.stopPropagation(); handleRunTest(); }}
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
                  onClick={(e) => { e.stopPropagation(); handleRunCleanup(); }}
                  disabled={!isRunning}
                  className="absolute right-1 top-1 h-7 w-7 text-muted-foreground hover:text-foreground"
                  title="Run Cleanup"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </Button>
              )}
            </div>

            {!task.isCtf && (
              <div className="flex items-center w-full relative group">
                <Button
                  variant={activeTab === 'solution' ? 'secondary' : 'ghost'}
                  className="justify-start font-medium h-9 px-3 w-full pr-9"
                  onClick={() => setActiveTab('solution')}
                >
                  Solution script
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => { e.stopPropagation(); handleRunSolution(); }}
                  disabled={!isRunning}
                  className="absolute right-1 top-1 h-7 w-7 text-muted-foreground hover:text-foreground"
                  title="Run Solution"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </Button>
              </div>
            )}

            <div className="flex items-center w-full relative group">
              <Button
                variant={activeTab === 'hints' ? 'secondary' : 'ghost'}
                className="justify-start font-medium h-9 px-3 w-full"
                onClick={() => setActiveTab('hints')}
              >
                Hints (JSON)
              </Button>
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

        {/* Inner Right: editor content */}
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

          {activeTab === 'solution' && (
            <div className="flex-1 flex flex-col h-full w-full">
              <div className="text-xs text-muted-foreground px-4 py-2 bg-muted/20 border-b border-border/50 shrink-0">
                Automated bash solution script for non-CTF evaluation questions.
              </div>
              <div className="flex-1 overflow-hidden bg-[#0a0a0a]">
                <CodeMirror height="100%" value={task.solution || '#!/bin/bash\n\n# Write your solution script here...\n'} theme="dark" extensions={editorExtensions} onChange={(value) => updateTask(topicIndex, taskIndex, 'solution', value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} style={{ fontSize: '13px', fontFamily: 'monospace' }} className="w-full h-full" />
              </div>
            </div>
          )}

          {activeTab === 'hints' && (
            <div className="flex-1 flex flex-col h-full w-full overflow-y-auto p-6 bg-zinc-950 text-foreground">
              <div className="max-w-2xl mx-auto w-full space-y-6">
                <div>
                  <h3 className="text-base font-semibold">Progressive Hints</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Add short, progressive hints to guide students if they get stuck. These will be stored as a JSON string array in the database.
                  </p>
                </div>

                <div className="space-y-3">
                  {(task.hints || []).map((hint, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-zinc-900/80 p-3 rounded-lg border border-border/40">
                      <span className="text-xs font-mono font-bold text-muted-foreground mt-2 w-6 shrink-0">#{idx + 1}</span>
                      <textarea
                        value={hint}
                        onChange={(e) => {
                          const newHints = [...(task.hints || [])];
                          newHints[idx] = e.target.value;
                          updateTask(topicIndex, taskIndex, 'hints', newHints);
                        }}
                        rows={2}
                        placeholder="Enter hint text..."
                        className="flex-1 bg-zinc-950 border border-border/50 rounded p-2 text-xs font-sans text-foreground resize-y focus:outline-none focus:border-primary/50"
                      />
                      <div className="flex flex-col gap-1 shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground hover:text-foreground"
                          disabled={idx === 0}
                          onClick={() => {
                            const newHints = [...(task.hints || [])];
                            [newHints[idx - 1], newHints[idx]] = [newHints[idx], newHints[idx - 1]];
                            updateTask(topicIndex, taskIndex, 'hints', newHints);
                          }}
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground hover:text-foreground"
                          disabled={idx === (task.hints || []).length - 1}
                          onClick={() => {
                            const newHints = [...(task.hints || [])];
                            [newHints[idx + 1], newHints[idx]] = [newHints[idx], newHints[idx + 1]];
                            updateTask(topicIndex, taskIndex, 'hints', newHints);
                          }}
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 text-muted-foreground hover:text-rose-400"
                          onClick={() => {
                            const newHints = (task.hints || []).filter((_, i) => i !== idx);
                            updateTask(topicIndex, taskIndex, 'hints', newHints);
                          }}
                          title="Delete Hint"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}

                  {(task.hints || []).length === 0 && (
                    <div className="text-center py-8 text-xs text-muted-foreground border border-dashed border-border/40 rounded-lg bg-zinc-900/30">
                      No hints added yet. Click below to add the first hint.
                    </div>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs font-medium border-border/50 bg-zinc-900/50 hover:bg-zinc-800"
                  onClick={() => {
                    const newHints = [...(task.hints || []), ""];
                    updateTask(topicIndex, taskIndex, 'hints', newHints);
                  }}
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Hint
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Terminal */}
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
                  <><Loader2 className="w-3 h-3 mr-1 animate-spin" />Starting...</>
                ) : (
                  <><Power className="w-3 h-3 mr-1" />{isRunning ? 'Disconnect' : 'Connect'}</>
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