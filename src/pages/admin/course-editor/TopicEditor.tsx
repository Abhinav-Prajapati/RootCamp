/**
 * @file TopicEditor.tsx
 * @description Sub-component for ModuleEditor. Manages a single topic and its tasks.
 */

import { useState } from 'react';
import { Trash2, Edit2, Eye, Terminal, Plus } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { TaskEditor } from './TaskEditor';
import type { Topic, Task } from '@/lib/types';

interface TopicEditorProps {
  topic: Topic;
  index: number;
  allModuleTaskIds: string[]; // <-- Added this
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
  const [previewMode, setPreviewMode] = useState(() => {
    const hasContent = topic.content && topic.content.trim().length > 0;
    const isDefaultBoilerplate = topic.content?.startsWith("Explain the concept here");
    return hasContent && !isDefaultBoilerplate;
  });

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between border-b border-border pb-6">
        <div className="flex-1 mr-6">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest block mb-2">
            Topic Title
          </label>
          <Input
            value={topic.title}
            onChange={(e) => updateTopic(index, 'title', e.target.value)}
            className="bg-transparent border-none text-3xl font-semibold text-foreground px-0 h-auto shadow-none focus-visible:ring-0 placeholder:text-muted"
            placeholder="Enter topic title..."
          />
        </div>
        <Button
          variant="outline"
          onClick={() => deleteTopic(index)}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive border-transparent shrink-0"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Delete Topic
        </Button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
            Learning Content (Markdown)
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPreviewMode(!previewMode)}
            className="h-7 text-xs text-muted-foreground hover:text-foreground"
          >
            {previewMode ? <><Edit2 className="w-3 h-3 mr-1.5" /> Edit</> : <><Eye className="w-3 h-3 mr-1.5" /> Preview</>}
          </Button>
        </div>

        {previewMode ? (
          <div className="bg-muted/10 border border-border rounded-lg p-6 min-h-[200px]">
            <MarkdownRenderer content={topic.content || '*No content provided...*'} />
          </div>
        ) : (
          <Textarea
            value={topic.content ?? ''}
            onChange={(e) => updateTopic(index, 'content', e.target.value)}
            className="bg-background border-border text-foreground min-h-[300px] font-mono text-sm resize-y rounded-lg p-4"
            placeholder="Write your guide using Markdown..."
          />
        )}
      </div>

      <div className="pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-foreground flex items-center gap-2">
            <Terminal className="w-5 h-5 text-muted-foreground" />
            Action Items & Objectives ({(topic.tasks || []).length})
          </h3>
          <Button
            onClick={() => addTaskToTopic(index)}
            className="bg-foreground text-background hover:bg-foreground/90"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
        </div>

        <div className="space-y-6">
          {(topic.tasks || []).length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-lg text-muted-foreground text-sm">
              No tasks added yet. Add a task to create objectives for this topic.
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
  );
}