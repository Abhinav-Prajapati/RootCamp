import { Puck } from '@measured/puck';
import CodeMirror from '@uiw/react-codemirror';
import { config } from '@/components/puck/config';
import '@/components/puck/puck.css';
import { Plus, Trash2, FileText, Flag, ListTodo } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EDITOR_DEBOUNCE_MS } from '@/config';

import type { Task, Topic } from '../../types';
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

  const [activeTab, setActiveTab] = useState<string>('topic-content');

  const handleAddTask = () => {
    addTaskToTopic(index);
    const newIdx = (topic.tasks || []).length;
    setActiveTab(`task-${newIdx}`);
  };

  const handleRemoveTask = (tIdx: number) => {
    removeTask(index, tIdx);
    if (activeTab === `task-${tIdx}`) {
      setActiveTab('topic-content');
    }
  };

  return (
    <Card className="mb-6 shadow-sm border-primary/20">
      <CardContent className="p-4 space-y-5">
        {/* ── Header row: title + action buttons ── */}
        <div className="flex flex-col gap-3 border-b border-primary/10 pb-4 relative">
          <h2 className="text-xl font-bold text-foreground truncate">
            {topic.title || `Topic ${index + 1}`}
          </h2>
          
          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-sm">
              <Input
                id={`topic-title-${index}`}
                value={topic.title}
                onChange={(e) => updateTopic(index, 'title', e.target.value)}
                className="h-9 font-medium"
                placeholder="Rename Topic..."
              />
            </div>

            {/* Right-side actions */}
            <div className="flex items-center gap-5 ml-auto">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`terminal-default-${index}`}
                  checked={terminalByDefault}
                  onCheckedChange={(checked) => updateTopic(index, 'add_terminal_by_default', checked === true)}
                />
                <label htmlFor={`terminal-default-${index}`} className="text-sm font-medium leading-none cursor-pointer">
                  Terminal by Default
                </label>
              </div>

              <Button
                onClick={() => deleteTopic(index)}
                variant="destructive"
                size="sm"
              >
                <Trash2 className="w-4 h-4 mr-2" /> DELETE TOPIC
              </Button>
            </div>
          </div>
        </div>

        {/* ── Main Tab Layout ── */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList>
              <TabsTrigger value="topic-content">
                <FileText className="w-4 h-4 mr-2 opacity-70" /> Module Content
              </TabsTrigger>
              {(topic.tasks || []).map((task, tIdx) => (
                <TabsTrigger key={tIdx} value={`task-${tIdx}`}>
                  {task.is_ctf ? (
                    <Flag className="w-4 h-4 mr-2 opacity-70" />
                  ) : (
                    <ListTodo className="w-4 h-4 mr-2 opacity-70" />
                  )}
                  {task.title || `Task ${tIdx + 1}`}
                </TabsTrigger>
              ))}
            </TabsList>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddTask}
            >
              <Plus className="w-4 h-4 mr-2" /> ADD TASK
            </Button>
          </div>

          <TabsContent value="topic-content">
            {/* ── Nested Editor + Preview ── */}
            <div>
              {(() => {
                let puckData: any = { content: [], root: { props: { title: topic.title || "Topic" } }, zones: {} };
                let isLegacy = false;

                const sanitizePuckData = (data: any) => {
                  if (!data) return data;
                  if (Array.isArray(data.content)) {
                    data.content.forEach((item: any, i: number) => {
                      if (!item.props) item.props = {};
                      if (!item.props.id) item.props.id = `item-${Date.now()}-${i}`;
                    });
                  }
                  if (data.zones) {
                    Object.keys(data.zones).forEach(zoneKey => {
                      if (Array.isArray(data.zones[zoneKey])) {
                        data.zones[zoneKey].forEach((item: any, i: number) => {
                          if (!item.props) item.props = {};
                          if (!item.props.id) item.props.id = `item-${zoneKey}-${Date.now()}-${i}`;
                        });
                      }
                    });
                  }
                  return data;
                };

                if (localContent) {
                  try {
                    const parsed = JSON.parse(localContent);
                    if (parsed && typeof parsed === 'object' && ('content' in parsed || 'zones' in parsed)) {
                      puckData = sanitizePuckData(parsed);
                    } else {
                      isLegacy = true;
                    }
                  } catch {
                    isLegacy = true;
                  }
                }

                return (
                  <div className="border border-primary/20 bg-[#0a0e17] min-h-[600px] flex flex-col relative">
                    {isLegacy ? (
                      <div className="p-4 flex flex-col h-full">
                        <div className="mb-4 flex items-center justify-between">
                          <span className="text-sm text-yellow-500/80 font-medium tracking-wide">Legacy Markdown Content Detected</span>
                          <Button variant="outline" size="sm" onClick={() => {
                            const newData = { 
                              content: [{ type: "Paragraph", props: { text: localContent, id: `Paragraph-${Date.now()}` } }], 
                              root: { props: { title: topic.title || "Topic" } }, 
                              zones: {} 
                            };
                            handleEditorChange(JSON.stringify(newData));
                          }}>
                            Convert to Visual Editor
                          </Button>
                        </div>
                        <CodeMirror
                          value={localContent}
                          theme="dark"
                          extensions={markdownEditorExtensions}
                          onChange={handleEditorChange}
                          className="text-[14px] flex-1"
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 overflow-hidden">
                        <Puck
                          config={config}
                          data={puckData}
                          onPublish={(data) => {
                            handleEditorChange(JSON.stringify(data));
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </TabsContent>

          {(topic.tasks || []).map((task, tIdx) => (
            <TabsContent key={(task as any)._ui_key || task.created_at || tIdx} value={`task-${tIdx}`} className="mt-0 pt-4">
              <TaskEditor
                task={task}
                topicIndex={index}
                taskIndex={tIdx}
                totalTasks={(topic.tasks || []).length}
                allModuleTaskIds={allModuleTaskIds}
                updateTask={updateTask}
                removeTask={(_, taskIdx) => handleRemoveTask(taskIdx)}
                moveTask={moveTask}
              />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}