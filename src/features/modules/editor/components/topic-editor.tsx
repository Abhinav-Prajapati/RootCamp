import CodeMirror from '@uiw/react-codemirror';
import { Plus,Terminal, Trash2 } from 'lucide-react';
import { useEffect, useRef,useState } from 'react';

import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SwitchControl,
  SwitchHiddenInput,
  SwitchLabel,
  SwitchRoot,
  SwitchThumb,
} from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EDITOR_DEBOUNCE_MS } from '@/config';

import type { Task,Topic } from '../../types';
import { useTopicEditor } from '../hooks/useTopicEditor';
import { TaskEditor } from './task-editor';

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
  const {
    markdownEditorExtensions,
  } = useTopicEditor(topic);

  // Debounced content logic
  const [localContent, setLocalContent] = useState(topic.content ?? '');
  const prevPropContent = useRef(topic.content ?? '');
  const latestLocalRef = useRef(topic.content ?? '');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (topic.content !== prevPropContent.current) {
    prevPropContent.current = topic.content ?? '';
    if (topic.content !== latestLocalRef.current) {
      setLocalContent(topic.content ?? '');
      latestLocalRef.current = topic.content ?? '';
    }
  }

  const handleEditorChange = (value: string) => {
    setLocalContent(value);
    latestLocalRef.current = value;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      updateTopic(index, 'content', value);
    }, EDITOR_DEBOUNCE_MS);
  };

  const terminalByDefault = topic.add_terminal_by_default ?? false;



  return (
    <div className="relative group bg-background/50 border border-primary/20 rounded-none mb-8 shadow-sm">
      <div className="relative z-10 flex flex-col p-6 space-y-6">
        {/* ── Header row: title + action buttons ── */}
        <div className="flex items-end justify-between border-b border-primary/20 pb-4 relative">
          <div className="flex-1 mr-6">
            <label htmlFor={`topic-title-${index}`} className="font-bold text-primary/70 uppercase tracking-widest block mb-2">
              Topic Title
            </label>
            <Input
              id={`topic-title-${index}`}
              value={topic.title}
              onChange={(e) => updateTopic(index, 'title', e.target.value)}
              className="bg-transparent border-none text-3xl font-bold text-foreground px-0 h-auto shadow-none focus-visible:ring-0 placeholder:text-muted/50 uppercase drop-shadow-sm tracking-wide"
              placeholder="ENTER TOPIC TITLE..."
            />
          </div>

          {/* Right-side buttons */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Terminal-by-default switch */}
            <SwitchRoot
              checked={terminalByDefault}
              onCheckedChange={(details) => updateTopic(index, 'add_terminal_by_default', details.checked)}
            >
              <SwitchControl>
                <SwitchThumb />
              </SwitchControl>
              <SwitchLabel>Terminal by Default</SwitchLabel>
              <SwitchHiddenInput />
            </SwitchRoot>

            <Button
              onClick={() => deleteTopic(index)}
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" /> DELETE TOPIC
            </Button>
          </div>
        </div>

        {/* ── Side-by-side Editor + Preview ── */}
        <div>
          <Tabs defaultValue="editor" className="w-full">
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold text-primary/70 uppercase tracking-widest">
                Content Markdown
              </div>
              <TabsList className="bg-background/50 border border-primary/20">
                <TabsTrigger value="editor">Editor</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
            </div>

            {/* Snippet toolbar */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="text-[10px] text-primary/40 uppercase tracking-widest mr-1 font-bold">Insert:</span>
              {[
                { label: '📋 Cards', snippet: '```cards\n- icon: rocket\n  title: Card Title\n  text: Card description here.\n- icon: shield\n  title: Another Card\n  text: Another description.\n```' },
                { label: '📌 Concepts', snippet: '```concepts\n- icon: file\n  title: Concept Title\n  text: Brief explanation.\n- icon: terminal\n  title: Another Concept\n  text: Another explanation.\n```' },
                { label: '💡 Callout', snippet: '```callout\ntype: tip\nThe terminal is not just for experts — it\'s for anyone who wants more control.\n```' },
                { label: '⭐ Takeaway', snippet: '```callout\ntype: key-takeaway\nicon: star\ntitle: Key Takeaway\nYour key insight goes here.\n```' },
                { label: '🖼 Image', snippet: '```image\nsrc: https://example.com/image.png\nalt: Image description\ncaption: Optional caption\naspect: 16/9\nwidth: 320\n```' },
                { label: '🔲 Layout', snippet: '````layout\n:::col{7}\nLeft column content here.\n:::col{5}\nRight column content here.\n````' },
              ].map(({ label, snippet }) => (
                <Button
                  key={label}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 text-[11px] font-mono text-primary/70"
                  onClick={() => {
                    const current = localContent ?? '';
                    const separator = current && !current.endsWith('\n') ? '\n\n' : current ? '\n' : '';
                    handleEditorChange(current + separator + snippet + '\n');
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>

            <TabsContent value="editor" className="mt-0">
              <div className="border border-primary/20 bg-[#0a0e17]">
                <CodeMirror
                  value={localContent}
                  theme="dark"
                  extensions={markdownEditorExtensions}
                  onChange={handleEditorChange}
                  basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true }}
                  style={{ fontSize: '16px', fontFamily: '"JetBrains Mono", monospace' }}
                  className="min-h-[400px]"
                  placeholder="Write your guide using Markdown..."
                />
              </div>
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <div className="border border-primary/20 bg-[#060a12] p-6 min-h-[400px] font-sans">
                <MarkdownRenderer content={topic.content || '*No content provided...*'} />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* ── Action Items (Tasks) ── */}
        <div className="pt-6 border-t border-primary/20 relative">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 tracking-widest uppercase drop-shadow-sm">
              <Terminal className="w-5 h-5 text-primary opacity-70" />
              ACTION ITEMS ({(topic.tasks || []).length})
            </h3>
            <Button
              variant="outline"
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