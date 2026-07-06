import { FileText, Flag, ListTodo,Plus } from 'lucide-react';
import { useEffect,useRef, useState } from 'react';

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EDITOR_DEBOUNCE_MS } from '@/config';
import { MarkdownEditor } from '@/features/builder/components/markdown-editor';

import type { Task, Topic } from '../../types';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback';
import { TaskEditor } from './task-editor';

interface TopicEditorProps {
  topic: Topic;
  index: number;
  allModuleTaskIds: string[];
  updateTopic: <K extends keyof Topic>(index: number, field: K, value: Topic[K]) => void;
  deleteTopic: (index: number) => void;
  addTaskToTopic: (topicIndex: number) => void;
  updateTask: <K extends keyof Task>(topicIndex: number, taskIndex: number, field: K, value: Task[K]) => void;
  updateTaskFields?: (topicIndex: number, taskIndex: number, fields: Partial<Task>) => void;
  removeTask: (topicIndex: number, taskIndex: number) => void;
  moveTask: (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => void;
  activeTopicTab: string;
  setActiveTopicTab: (val: string) => void;
}

export function TopicEditor({
  topic, index, allModuleTaskIds, updateTopic,
  addTaskToTopic, updateTask, updateTaskFields, removeTask, moveTask,
  activeTopicTab, setActiveTopicTab
}: TopicEditorProps) {
  // Debounced content logic — timer auto-cleans on unmount
  const [localContent, setLocalContent] = useState(topic.content ?? '');
  const prevPropContent = useRef(topic.content ?? '');
  const latestLocalRef = useRef(topic.content ?? '');

  useEffect(() => {
    if (topic.content !== prevPropContent.current) {
      prevPropContent.current = topic.content ?? '';
      if (topic.content !== latestLocalRef.current) {
        setLocalContent(topic.content ?? '');
        latestLocalRef.current = topic.content ?? '';
      }
    }
  }, [topic.content]);

  const { debounced: debouncedUpdateTopic } = useDebouncedCallback(
    (value: string) => updateTopic(index, 'content', value),
    EDITOR_DEBOUNCE_MS,
  );

  const handleEditorChange = (value: string) => {
    setLocalContent(value);
    latestLocalRef.current = value;
    debouncedUpdateTopic(value);
  };

  const prevTasksLength = useRef((topic.tasks || []).length);
  useEffect(() => {
    const currentLength = (topic.tasks || []).length;
    if (currentLength > prevTasksLength.current) {
      setActiveTopicTab(`task-${currentLength - 1}`);
    }
    prevTasksLength.current = currentLength;
  }, [(topic.tasks || []).length]);

  const handleRemoveTask = (tIdx: number) => {
    removeTask(index, tIdx);
    if (activeTopicTab === `task-${tIdx}`) {
      setActiveTopicTab('topic-content');
    }
  };

  return (
    <Tabs value={activeTopicTab} onValueChange={setActiveTopicTab} className="flex flex-col gap-0 w-full h-full overflow-hidden">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar px-4">
        <TabsList className="bg-transparent h-auto p-0 m-0 gap-1">
          <TabsTrigger value="topic-content" className="data-[state=active]:bg-muted/50 px-3 py-1.5 h-8">
            <FileText className="w-4 h-4 mr-2 opacity-70" /> Module Markdown
          </TabsTrigger>
          {(topic.tasks || []).map((task, tIdx) => (
            <TabsTrigger key={tIdx} value={`task-${tIdx}`} className="data-[state=active]:bg-muted/50 px-3 py-1.5 h-8">
              {task.isCtf ? (
                <Flag className="w-4 h-4 mr-2 opacity-70" />
              ) : (
                <ListTodo className="w-4 h-4 mr-2 opacity-70" />
              )}
              {task.title || `Task ${tIdx + 1}`}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="ml-auto">
          <Button size="sm" onClick={() => addTaskToTopic(index)} variant="secondary">
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
        <TabsContent value="topic-content" className="flex-1 flex flex-col h-full w-full min-h-0 m-0 border-0 data-[state=inactive]:hidden">
          {/* ── Nested Editor + Preview ── */}
          <div className="flex-1 flex flex-col min-h-0 h-full relative">
              <MarkdownEditor
                contentString={localContent}
                onChange={handleEditorChange}
                title={topic.title || "Topic"}
              />
          </div>
        </TabsContent>

          {(topic.tasks || []).map((task, tIdx) => (
            <TabsContent key={(task as any)._ui_key || task.createdAt || tIdx} value={`task-${tIdx}`} className="flex-1 flex flex-col h-full w-full min-h-0 m-0 border-0 data-[state=inactive]:hidden">
              <TaskEditor
                task={task}
                topicIndex={index}
                taskIndex={tIdx}
                totalTasks={(topic.tasks || []).length}
                allModuleTaskIds={allModuleTaskIds}
                updateTask={updateTask}
                updateTaskFields={updateTaskFields}
                removeTask={(_, taskIdx) => handleRemoveTask(taskIdx)}
                moveTask={moveTask}
              />
            </TabsContent>
          ))}
      </div>
    </Tabs>
  );
}