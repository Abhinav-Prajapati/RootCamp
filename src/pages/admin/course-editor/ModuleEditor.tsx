/**
 * @file ModuleEditor.tsx
 * @description Main wrapper for the comprehensive module editor interface.
 * Orchestrates state management and renders logical chunks (Configuration, Topics).
 */

import { useState } from 'react';
import { Save, ArrowLeft, FileJson, Loader2, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
import type { ModuleData, Topic, Task } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { saveModuleFull, deleteTopic as apiDeleteTopic, deleteTask as apiDeleteTask } from '@/lib/api';

import { ModuleConfiguration } from './ModuleConfiguration';
import { TopicEditor } from './TopicEditor';

function createDefaultTask(topicId: string): Task {
  const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    topic_id: topicId,
    title: "New Task",
    description: "",
    verify_command: `echo '@@GRADER@@{"id":"${id}","status":"passed"}'\n`,
    setup_script: null,
    cleanup_script: null,
    has_setup: false,
    order_index: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

interface ModuleEditorProps {
  module: ModuleData;
  onSave: (m: ModuleData) => void;
  onCancel: () => void;
}

export function ModuleEditor({ module: initialModule, onSave, onCancel }: ModuleEditorProps) {
  const [mod, setMod] = useState<ModuleData>(initialModule);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  const handleSaveToDatabase = async () => {
    setSaving(true);
    try {
      await saveModuleFull(mod, user?.id);
      onSave(mod);
    } catch (err) {
      console.error("Save failed:", err);
      alert("Failed to save changes. Check console.");
    } finally {
      setSaving(false);
    }
  };

  const addTopic = () => {
    const newTopic: Topic = {
      id: `topic_${Date.now()}`,
      module_id: mod.id,
      title: "New Topic",
      content: "Explain the concept here...\n\n```bash\n# Code example here\n```",
      order_index: (mod.topics || []).length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: null,
      updated_by: null,
      tasks: [createDefaultTask(`topic_${Date.now()}`)]
    };
    setMod({ ...mod, topics: [...(mod.topics || []), newTopic] });
  };

  const updateTopic = (index: number, field: keyof Topic, value: any) => {
    const newTopics = [...(mod.topics || [])];
    newTopics[index] = { ...newTopics[index], [field]: value };
    setMod({ ...mod, topics: newTopics });
  };

  const updateTask = (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => {
    const newTopics = [...(mod.topics || [])];
    if (!newTopics[topicIndex].tasks) return;
    const tasks = [...newTopics[topicIndex].tasks!];
    tasks[taskIndex] = { ...tasks[taskIndex], [field]: value };
    if (field === 'id') {
      tasks[taskIndex].verify_command = tasks[taskIndex].verify_command?.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${value}\"`) ?? null;
    }
    newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const addTaskToTopic = (topicIndex: number) => {
    const newTopics = [...(mod.topics || [])];
    const topic = newTopics[topicIndex];
    const tasks = [...(topic.tasks || [])];
    tasks.push(createDefaultTask(topic.id));
    newTopics[topicIndex] = { ...topic, tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const removeTask = async (topicIndex: number, taskIndex: number) => {
    const newTopics = [...(mod.topics || [])];
    const tasks = [...(newTopics[topicIndex].tasks || [])];
    const taskToDelete = tasks[taskIndex];
    if (confirm('Delete this task? This cannot be undone.')) {
      try {
        await apiDeleteTask(taskToDelete.id);
      } catch (e) { /* silent catch for unsaved task */ }
      tasks.splice(taskIndex, 1);
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      setMod({ ...mod, topics: newTopics });
    }
  };

  const moveTask = (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => {
    const newTopics = [...(mod.topics || [])];
    const tasks = [...(newTopics[topicIndex].tasks || [])];
    if (direction === 'up' && taskIndex === 0) return;
    if (direction === 'down' && taskIndex === tasks.length - 1) return;
    const swapIndex = direction === 'up' ? taskIndex - 1 : taskIndex + 1;
    [tasks[taskIndex], tasks[swapIndex]] = [tasks[swapIndex], tasks[taskIndex]];
    newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const moveTopic = (index: number, direction: 'up' | 'down') => {
    if (!mod.topics) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === mod.topics.length - 1) return;
    const newTopics = [...mod.topics];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newTopics[index], newTopics[swapIndex]] = [newTopics[swapIndex], newTopics[index]];
    setMod({ ...mod, topics: newTopics });
  };

  const deleteTopic = async (index: number) => {
    if (!mod.topics) return;
    const topicToDelete = mod.topics[index];
    if (confirm("Delete this topic completely? This cannot be undone.")) {
      try {
        await apiDeleteTopic(topicToDelete.id);
      } catch (e) {
        console.error(e);
        alert("Failed to delete topic from DB.");
        return;
      }
      const newTopics = mod.topics.filter((_, i) => i !== index);
      setMod({ ...mod, topics: newTopics });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pb-32 transition-colors duration-300">

      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border shadow-sm">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
          </Button>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded border border-border">
              ID: {mod.id}
            </span>
            <Button
              onClick={handleSaveToDatabase}
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-500 text-white border-transparent"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mt-8 space-y-8">

        <ModuleConfiguration mod={mod} setMod={setMod} />

        {/* Topics List Orchestration */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <FileJson className="w-5 h-5 text-muted-foreground" /> Syllabus
            </h2>
            <Button onClick={addTopic} variant="outline" size="sm" className="bg-background text-foreground hover:bg-muted">
              <Plus className="w-4 h-4 mr-2" /> Add Topic
            </Button>
          </div>

          {(mod.topics || []).map((topic, index) => (
            <TopicEditor
              key={topic.id}
              topic={topic}
              index={index}
              totalTopics={(mod.topics || []).length}
              updateTopic={updateTopic}
              deleteTopic={deleteTopic}
              moveTopic={moveTopic}
              addTaskToTopic={addTaskToTopic}
              updateTask={updateTask}
              removeTask={removeTask}
              moveTask={moveTask}
            />
          ))}
        </div>
      </div>
    </div>
  );
}