import { useEffect, useState, useRef } from 'react';
import { Trash2, Terminal, Plus } from 'lucide-react';
import {
  SwitchRoot,
  SwitchHiddenInput,
  SwitchControl,
  SwitchLabel,
  SwitchThumb,
} from '@/components/ui/switch';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Frame } from '@/components/ui/frame';
import { TaskEditor } from './task-editor';
import { useTopicEditor } from '../hooks/useTopicEditor';
import { EDITOR_DEBOUNCE_MS } from '@/config';
import type { Topic, Task } from '../../types';
import CodeMirror from '@uiw/react-codemirror';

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
    editorScrollRef,
    previewScrollRef,
    handleEditorScroll,
    handlePreviewScroll,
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

  const handleEditorScrollRef = useRef(handleEditorScroll);
  handleEditorScrollRef.current = handleEditorScroll;
  const handlePreviewScrollRef = useRef(handlePreviewScroll);
  handlePreviewScrollRef.current = handlePreviewScroll;

  // Attach scroll listeners
  useEffect(() => {
    const editorEl = editorScrollRef.current;
    const previewEl = previewScrollRef.current;

    const onEditorScroll = () => handleEditorScrollRef.current();
    const onPreviewScroll = () => handlePreviewScrollRef.current();

    if (editorEl) editorEl.addEventListener('scroll', onEditorScroll, { passive: true });
    if (previewEl) previewEl.addEventListener('scroll', onPreviewScroll, { passive: true });

    return () => {
      if (editorEl) editorEl.removeEventListener('scroll', onEditorScroll);
      if (previewEl) previewEl.removeEventListener('scroll', onPreviewScroll);
    };
  }, [editorScrollRef, previewScrollRef]);

  return (
    <div className="relative font-orbitron group">
      <div className="absolute inset-0 z-0 size-full transition-all duration-500 [--color-frame-1-stroke:var(--color-primary)]/40 [--color-frame-1-fill:transparent]">
        <Frame className="w-full h-full" paths={JSON.parse(`[{"show":true,"style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","16","0"],["L","100% - 16","0"],["L","100%","16"],["L","100%","100% - 16"],["L","100% - 16","100%"],["L","16","100%"],["L","0","100% - 16"],["L","0","16"],["L","16","0"]]}]`)} />
      </div>

      <div className="relative z-10 flex flex-col p-4 space-y-6">
        {/* ── Header row: title + action buttons ── */}
        <div className="flex items-end justify-between border-b border-primary/20 pb-6 relative">
          <div className="absolute left-0 bottom-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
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
              shape="simple"
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" /> DELETE TOPIC
            </Button>
          </div>
        </div>

        {/* ── Side-by-side Editor + Preview ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="font-bold text-primary/70 uppercase tracking-widest">
              Content Markdown
            </div>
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
              <button
                key={label}
                type="button"
                onClick={() => {
                  const current = localContent ?? '';
                  const separator = current && !current.endsWith('\n') ? '\n\n' : current ? '\n' : '';
                  handleEditorChange(current + separator + snippet + '\n');
                }}
                className="px-2.5 py-1 text-[11px] font-mono text-primary/60 bg-primary/5 border border-primary/15 rounded hover:bg-primary/10 hover:text-primary/80 transition-all cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Side-by-side panes */}
          <div className="grid grid-cols-2 gap-0 border border-primary/20 rounded-none overflow-hidden">
            {/* Editor Pane */}
            <div className="relative border-r border-primary/20">
              <div className="sticky top-0 z-10 bg-[#0a0e17] border-b border-primary/20 px-3 py-1.5 flex items-center gap-2">
                <span className="w-2 h-2 bg-cyan-500/60 rounded-full" />
                <span className="text-[10px] font-bold text-primary/60 uppercase tracking-[0.2em]">Editor</span>
              </div>
              <div
                ref={editorScrollRef}
                className="overflow-y-auto"
                style={{ maxHeight: 'calc(80vh - 4rem)' }}
              >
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
            </div>

            {/* Preview Pane */}
            <div className="relative bg-[#060a12]">
              <div className="sticky top-0 z-10 bg-[#0a0e17] border-b border-primary/20 px-3 py-1.5 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500/60 rounded-full" />
                <span className="text-[10px] font-bold text-primary/60 uppercase tracking-[0.2em]">Preview</span>
              </div>
              <div
                ref={previewScrollRef}
                className="overflow-y-auto p-6 font-sans"
                style={{ maxHeight: 'calc(80vh - 4rem)' }}
              >
                <MarkdownRenderer content={topic.content || '*No content provided...*'} />
              </div>
            </div>
          </div>
        </div>

        {/* ── Action Items (Tasks) ── */}
        <div className="pt-6 border-t border-primary/20 relative">
          <div className="absolute left-0 top-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2 tracking-widest uppercase drop-shadow-sm">
              <Terminal className="w-5 h-5 text-primary opacity-70" />
              ACTION ITEMS ({(topic.tasks || []).length})
            </h3>
            <Button
              variant="secondary"
              shape="simple"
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