/**
 * @file TopicEditor.tsx
 * @description Sub-component for ModuleEditor. Manages a single topic, its content
 * (Markdown), and orchestrates the list of tasks belonging to this topic.
 */

import { useState } from 'react';
import { ChevronUp, ChevronDown, Trash2, Edit2, Eye, Terminal, Plus } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { TaskEditor } from './TaskEditor';
import type { Topic, Task } from '@/lib/types';

interface TopicEditorProps {
  topic: Topic;
  index: number;
  totalTopics: number;
  updateTopic: (index: number, field: keyof Topic, value: any) => void;
  deleteTopic: (index: number) => void;
  moveTopic: (index: number, direction: 'up' | 'down') => void;
  addTaskToTopic: (topicIndex: number) => void;
  updateTask: (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
}

export function TopicEditor({
  topic, index, totalTopics, updateTopic, deleteTopic, moveTopic,
  addTaskToTopic, updateTask, removeTask, moveTask
}: TopicEditorProps) {

  // Default to preview mode if content exists and isn't just whitespace.
  // (You can also add a check to ignore the default boilerplate text if desired)
  const [previewMode, setPreviewMode] = useState(() => {
    const hasContent = topic.content && topic.content.trim().length > 0;
    const isDefaultBoilerplate = topic.content?.startsWith("Explain the concept here");

    return hasContent && !isDefaultBoilerplate;
  });

  return (
    <Card className="bg-card border-border shadow-sm relative overflow-visible group">
      {/* Order Controls (Floating Left) */}
      <div className="absolute -left-12 top-6 flex flex-col gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" onClick={() => moveTopic(index, 'up')} disabled={index === 0} className="h-8 w-8 hover:bg-muted text-muted-foreground">
          <ChevronUp className="w-4 h-4" />
        </Button>
        <div className="h-8 w-8 flex items-center justify-center font-mono text-xs text-muted-foreground">{index + 1}</div>
        <Button variant="ghost" size="icon" onClick={() => moveTopic(index, 'down')} disabled={index === totalTopics - 1} className="h-8 w-8 hover:bg-muted text-muted-foreground">
          <ChevronDown className="w-4 h-4" />
        </Button>
      </div>

      <CardContent className="p-0">
        {/* Topic Header & Title */}
        <div className="p-6 border-b border-border bg-muted/20">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Topic Title</label>
              <Input
                value={topic.title}
                onChange={(e) => updateTopic(index, 'title', e.target.value)}
                className="bg-background border-border text-foreground font-medium text-lg h-12"
              />
            </div>
            <Button variant="ghost" size="icon" onClick={() => deleteTopic(index)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 mt-6">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Topic Content / Markdown */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
              Markdown Content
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
            <div className="bg-background border border-border rounded-md p-5 min-h-[200px] overflow-y-auto">
              <MarkdownRenderer content={topic.content || '*No content provided...*'} />
            </div>
          ) : (
            <Textarea
              value={topic.content}
              onChange={(e) => updateTopic(index, 'content', e.target.value)}
              className="bg-background border-border text-foreground min-h-[200px] font-mono text-sm resize-y"
              placeholder="Write your guide using Markdown..."
            />
          )}
        </div>

        {/* Tasks Container */}
        <div className="p-6 bg-muted/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Terminal className="w-4 h-4 text-muted-foreground" /> Objectives ({(topic.tasks || []).length})
            </h3>
            <Button
              onClick={() => addTaskToTopic(index)}
              variant="outline"
              size="sm"
              className="h-8 text-xs bg-background"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Task
            </Button>
          </div>

          <div className="space-y-4">
            {(topic.tasks || []).map((task, tIdx) => (
              <TaskEditor
                key={task.id}
                task={task}
                topicIndex={index}
                taskIndex={tIdx}
                totalTasks={(topic.tasks || []).length}
                updateTask={updateTask}
                removeTask={removeTask}
                moveTask={moveTask}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}