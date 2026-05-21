import { Trash2, Edit2, Eye, Terminal, Plus, TerminalSquare } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Frame } from '@/components/ui/frame';
import { TaskEditor } from './task-editor';
import { useTopicEditor } from '../hooks/useTopicEditor';
import type { Topic, Task } from '../../types';

interface TopicEditorProps {
  topic: Topic;
  index: number;
  allModuleTaskIds: string[];
  updateTopic: (index: number, field: keyof Topic, value: any) => void;
  deleteTopic: (index: number) => void;
  addTaskToTopic: (topicIndex: number) => void;
  updateTask: (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
}

export function TopicEditor({
  topic, index, allModuleTaskIds, updateTopic, deleteTopic,
  addTaskToTopic, updateTask, removeTask, moveTask
}: TopicEditorProps) {
  const { previewMode, togglePreviewMode } = useTopicEditor(topic);

  const terminalByDefault = topic.add_terminal_by_default ?? false;

  return (
    <div className="relative font-orbitron group">
      <div className="absolute inset-0 z-0 size-full transition-all duration-500 [--color-frame-1-stroke:var(--color-primary)]/40 [--color-frame-1-fill:transparent]">
        <Frame className="w-full h-full" paths={JSON.parse(`[{"show":true,"style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","16","0"],["L","100% - 16","0"],["L","100%","16"],["L","100%","100% - 16"],["L","100% - 16","100%"],["L","16","100%"],["L","0","100% - 16"],["L","0","16"],["L","16","0"]]}]`)} />
      </div>

      <div className="relative z-10 flex flex-col p-8 space-y-8">
        {/* ── Header row: title + action buttons ── */}
        <div className="flex items-end justify-between border-b border-primary/20 pb-6 relative">
          <div className="absolute left-0 bottom-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
          <div className="flex-1 mr-6">
            <label className="font-bold text-primary/70 uppercase tracking-widest block mb-2">
              Topic Title
            </label>
            <Input
              value={topic.title}
              onChange={(e) => updateTopic(index, 'title', e.target.value)}
              className="bg-transparent border-none text-3xl font-bold text-foreground px-0 h-auto shadow-none focus-visible:ring-0 placeholder:text-muted/50 uppercase drop-shadow-sm tracking-wide"
              placeholder="ENTER TOPIC TITLE..."
            />
          </div>

          {/* Right-side buttons */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Terminal-by-default toggle */}
            <button
              type="button"
              onClick={() => updateTopic(index, 'add_terminal_by_default', !terminalByDefault)}
              title={terminalByDefault ? 'Terminal always shown — click to disable' : 'Click to always show a terminal for this topic'}
              className={[
                'flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest',
                'border transition-all duration-200 cursor-pointer rounded-none',
                terminalByDefault
                  ? 'border-primary/70 bg-primary/15 text-primary shadow-[0_0_10px_rgba(6,182,212,0.25)] hover:bg-primary/20'
                  : 'border-primary/20 bg-transparent text-primary/40 hover:border-primary/40 hover:text-primary/60 hover:bg-primary/5',
              ].join(' ')}
            >
              <TerminalSquare
                className={`w-3.5 h-3.5 transition-colors ${terminalByDefault ? 'text-primary drop-shadow-[0_0_4px_rgba(6,182,212,0.7)]' : 'text-primary/40'}`}
              />
              Terminal Default
              {/* Tiny status pill */}
              <span
                className={[
                  'ml-1 px-1.5 py-0.5 text-[9px] font-black rounded-sm leading-none',
                  terminalByDefault ? 'bg-primary/30 text-primary' : 'bg-primary/10 text-primary/40',
                ].join(' ')}
              >
                {terminalByDefault ? 'ON' : 'OFF'}
              </span>
            </button>

            <Button
              onClick={() => deleteTopic(index)}
              shape='flat'
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" /> DELETE TOPIC
            </Button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="font-bold text-primary/70 uppercase tracking-widest">
              Content Markdown
            </label>
            <Button
              onClick={togglePreviewMode}
              shape='flat'
              variant="secondary"
            >
              {previewMode ? <><Edit2 className="w-3 h-3 mr-1.5" /> EDIT</> : <><Eye className="w-3 h-3 mr-1.5" /> PREVIEW</>}
            </Button>
          </div>

          {/* Snippet toolbar — only in edit mode */}
          {!previewMode && (
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-[10px] text-primary/40 uppercase tracking-widest mr-1 font-bold">Insert:</span>
              {[
                { label: '📋 Cards', snippet: '```cards\n- icon: rocket\n  title: Card Title\n  text: Card description here.\n- icon: shield\n  title: Another Card\n  text: Another description.\n```' },
                { label: '📌 Concepts', snippet: '```concepts\n- icon: file\n  title: Concept Title\n  text: Brief explanation.\n- icon: terminal\n  title: Another Concept\n  text: Another explanation.\n```' },
                { label: '💡 Callout', snippet: '```callout\ntype: tip\nThe terminal is not just for experts — it\'s for anyone who wants more control.\n```' },
                { label: '⭐ Takeaway', snippet: '```callout\ntype: key-takeaway\nicon: star\ntitle: Key Takeaway\nYour key insight goes here.\n```' },
                { label: '🖼 Image', snippet: '```image\nsrc: https://example.com/image.png\nalt: Image description\ncaption: Optional caption\naspect: 16/9\nwidth: 320\n```' },
                { label: '🔲 Layout', snippet: '````layout\n:::col{7}\nLeft column content here.\n:::col{5}\nRight column content here.\n````' },
              ].map(({ label, snippet }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    const current = topic.content ?? '';
                    const separator = current && !current.endsWith('\n') ? '\n\n' : current ? '\n' : '';
                    updateTopic(index, 'content', current + separator + snippet + '\n');
                  }}
                  className="px-2.5 py-1 text-[11px] font-mono text-primary/60 bg-primary/5 border border-primary/15 rounded hover:bg-primary/10 hover:text-primary/80 transition-all cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {previewMode ? (
            <div className="bg-primary/5 border border-primary/20 rounded-none p-6 min-h-[200px] text-foreground font-sans">
              <MarkdownRenderer content={topic.content || '*No content provided...*'} />
            </div>
          ) : (
            <Textarea
              value={topic.content ?? ''}
              onChange={(e) => updateTopic(index, 'content', e.target.value)}
              className="bg-background/50 border-primary/30 text-foreground min-h-[300px] font-mono text-sm resize-y rounded-none p-4 focus-visible:ring-primary/50 shadow-inner"
              placeholder="Write your guide using Markdown..."
            />
          )}
        </div>

        <div className="pt-6 border-t border-primary/20 relative">
          <div className="absolute left-0 top-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 tracking-widest uppercase drop-shadow-sm">
              <Terminal className="w-5 h-5 text-primary opacity-70" />
              ACTION ITEMS ({(topic.tasks || []).length})
            </h3>
            <Button
              variant="secondary"
              shape='flat'
              onClick={() => addTaskToTopic(index)}
            >
              <Plus className="w-4 h-4 mr-2" /> ADD TASK
            </Button>
          </div>

          <div className="space-y-6">
            {(topic.tasks || []).length === 0 ? (
              <div className="text-center py-12 border border-dashed border-primary/30 bg-primary/5 rounded-none text-primary/70 text-sm font-bold tracking-widest uppercase">
                NO TASKS ADDED YET. ADD A TASK TO CREATE OBJECTIVES FOR THIS TOPIC.
              </div>
            ) : (
              (topic.tasks || []).map((task, tIdx) => (
                <TaskEditor
                  key={(task as any)._ui_key || task.created_at || tIdx}
                  task={task}
                  topicIndex={index}
                  taskIndex={tIdx}
                  totalTasks={(topic.tasks || []).length}
                  allModuleTaskIds={allModuleTaskIds}
                  updateTask={updateTask}
                  removeTask={removeTask}
                  moveTask={moveTask}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}