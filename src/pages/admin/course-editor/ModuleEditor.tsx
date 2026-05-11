/**
 * @file ModuleEditor.tsx
 * @description Main wrapper for the comprehensive module editor interface.
 * Uses a sidebar layout for easy navigation between configuration and topics.
 */

import { useState } from 'react';
import { Save, ArrowLeft, Loader2, Plus, Settings, BookOpen, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import type { ModuleData, Topic, Task } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { saveModuleFull, deleteTopic as apiDeleteTopic, deleteTask as apiDeleteTask } from '@/lib/api';

import { ModuleConfiguration } from './ModuleConfiguration';
import { TopicEditor } from './TopicEditor';

// Helper to convert Title to slug/kebab-case
const generateTaskId = (title: string) => {
  return title.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '');
};

function createDefaultTask(topicId: string, taskCount: number): Task & { _ui_key?: string } {
  const title = `New Task ${taskCount + 1}`;
  const id = generateTaskId(title);

  return {
    _ui_key: `key_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    id,
    topic_id: topicId,
    title,
    description: "",
    verify_command: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${id}","status":"passed"}'\n`,
    setup_script: null,
    cleanup_script: null,
    has_setup: false,
    order_index: taskCount,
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
  const [activeTab, setActiveTab] = useState<'config' | number>('config');
  const { user } = useAuth();

  // Compute a list of all Task IDs in this module for duplicate detection
  const allModuleTaskIds = (mod.topics || []).flatMap(t => (t.tasks || []).map(tsk => tsk.id));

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
    const topicId = `topic_${(mod.topics || []).length + 1}_${Math.random().toString(36).slice(2, 6)}`;
    const newTopic: Topic = {
      id: topicId,
      module_id: mod.id,
      title: "New Topic",
      content: "Explain the concept here...\n\n```bash\n# Code example here\n```",
      order_index: (mod.topics || []).length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: null,
      updated_by: null,
      tasks: [createDefaultTask(topicId, 0)]
    };
    const updatedTopics = [...(mod.topics || []), newTopic];
    setMod({ ...mod, topics: updatedTopics });
    setActiveTab(updatedTopics.length - 1);
  };

  const updateTopic = (index: number, field: keyof Topic, value: any) => {
    const newTopics = [...(mod.topics || [])];
    newTopics[index] = { ...newTopics[index], [field]: value };
    setMod({ ...mod, topics: newTopics });
  };

  const updateTask = (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => {
    const newTopics = [...(mod.topics || [])];
    if (!newTopics[topicIndex].tasks) return;
    const tasks = [...newTopics[topicIndex].tasks];

    // If the user types a new title, auto-generate and update the ID as well
    if (field === 'title') {
      const newTitle = value;
      const newId = generateTaskId(newTitle) || 'untitled-task';

      tasks[taskIndex] = { ...tasks[taskIndex], title: newTitle, id: newId };
      // Update verify command ID
      tasks[taskIndex].verify_command = tasks[taskIndex].verify_command?.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${newId}\"`) ?? null;
    }
    else if (field === 'id') {
      tasks[taskIndex] = { ...tasks[taskIndex], id: value };
      // Update verify command ID
      tasks[taskIndex].verify_command = tasks[taskIndex].verify_command?.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${value}\"`) ?? null;
    }
    else {
      tasks[taskIndex] = { ...tasks[taskIndex], [field]: value };
    }

    newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const addTaskToTopic = (topicIndex: number) => {
    const newTopics = [...(mod.topics || [])];
    const topic = newTopics[topicIndex];
    const tasks = [...(topic.tasks || [])];
    tasks.push(createDefaultTask(topic.id, tasks.length));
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
      } catch (e) { /* silent catch */ }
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

    if (activeTab === index) setActiveTab(swapIndex);
    else if (activeTab === swapIndex) setActiveTab(index);
  };

  const deleteTopic = async (index: number) => {
    if (!mod.topics) return;
    const topicToDelete = mod.topics[index];
    if (confirm(`Delete topic "${topicToDelete.title}" completely? This cannot be undone.`)) {
      try {
        await apiDeleteTopic(topicToDelete.id);
      } catch (e) {
        console.error(e);
        alert("Failed to delete topic from DB.");
        return;
      }
      const newTopics = mod.topics.filter((_, i) => i !== index);
      setMod({ ...mod, topics: newTopics });

      if (activeTab === index) setActiveTab('config');
      else if (typeof activeTab === 'number' && activeTab > index) setActiveTab(activeTab - 1);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pb-32 transition-colors duration-300">
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
          </Button>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded border border-border hidden sm:block">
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

      <div className="max-w-7xl mx-auto px-6 mt-8 flex flex-col md:flex-row gap-8">

        {/* LEFT SIDEBAR NAVIGATION */}
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
          <Button
            variant={activeTab === 'config' ? 'secondary' : 'ghost'}
            onClick={() => setActiveTab('config')}
            className="justify-start font-medium"
          >
            <Settings className="w-4 h-4 mr-2 text-muted-foreground" />
            Module Settings
          </Button>

          <div className="my-2 border-b border-border" />
          <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest px-3 mb-1">
            Topics ({(mod.topics || []).length})
          </div>

          <div className="space-y-1">
            {(mod.topics || []).map((topic, index) => (
              <div key={topic.id} className="flex items-center group">
                <Button
                  variant={activeTab === index ? 'secondary' : 'ghost'}
                  onClick={() => setActiveTab(index)}
                  className={`justify-start flex-1 truncate text-left ${activeTab === index ? 'font-medium' : 'text-muted-foreground'}`}
                >
                  <BookOpen className="w-4 h-4 mr-2 shrink-0 opacity-70" />
                  <span className="truncate">{topic.title || `Topic ${index + 1}`}</span>
                </Button>

                <div className="flex-col hidden group-hover:flex mr-1 shrink-0">
                  <button onClick={() => moveTopic(index, 'up')} disabled={index === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 p-0.5">
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button onClick={() => moveTopic(index, 'down')} disabled={index === (mod.topics?.length || 0) - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 p-0.5">
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Button onClick={addTopic} variant="outline" className="mt-4 border-dashed bg-transparent text-muted-foreground hover:text-foreground">
            <Plus className="w-4 h-4 mr-2" /> Add Topic
          </Button>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 min-w-0">
          {activeTab === 'config' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <ModuleConfiguration mod={mod} setMod={setMod} />
            </div>
          )}

          {typeof activeTab === 'number' && mod.topics && mod.topics[activeTab] && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <TopicEditor
                topic={mod.topics[activeTab]}
                index={activeTab}
                allModuleTaskIds={allModuleTaskIds}
                updateTopic={updateTopic}
                deleteTopic={deleteTopic}
                addTaskToTopic={addTaskToTopic}
                updateTask={updateTask}
                removeTask={removeTask}
                moveTask={moveTask}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}