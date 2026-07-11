import { nanoid } from 'nanoid';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/providers/auth';

import { useDeleteTask, useDeleteTopic, useSaveModule } from '../../api';
import type { ModuleData, Task, Topic } from '../../types';
import { useEditorUIStore } from '../store/editor-ui-store';

function createDefaultTask(topicId: string, taskCount: number): Task & { _ui_key?: string } {
  const title = `New Task ${taskCount + 1}`;
  const id = `task_${nanoid(10)}`;

  return {
    _ui_key: `key_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    id,
    topicId: topicId,
    title,
    description: "",
    verifyCommand: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${id}","status":"passed"}'\n`,
    setupScript: null,
    cleanupScript: null,
    solution: null,
    hints: [],
    isCtf: false,
    ctfFlag: null,
    hasSetup: false,
    orderIndex: taskCount,
    xp: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

interface UseModuleEditorOptions {
  initialModule: ModuleData;
  onSave: (m: ModuleData) => void;
}

export function useModuleEditor({ initialModule, onSave }: UseModuleEditorOptions) {
  const mod = useEditorUIStore(s => s.mod);
  const setMod = useEditorUIStore(s => s.setMod);
  const setSavedMod = useEditorUIStore(s => s.setSavedMod);
  const activeTab = useEditorUIStore(s => s.activeTab);
  const setActiveTab = useEditorUIStore(s => s.setActiveTab);
  const activeTopicTab = useEditorUIStore(s => s.activeTopicTab);
  const setActiveTopicTab = useEditorUIStore(s => s.setActiveTopicTab);

  const DRAFT_KEY = `rootcamp_module_draft_${initialModule.id}`;

  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed && parsed.id === initialModule.id) {
          setMod(parsed);
          setSavedMod(initialModule);
          return;
        }
      } catch (e) {
        console.error("Failed to parse draft", e);
      }
    }
    setMod(initialModule);
    setSavedMod(initialModule);
    return () => setMod(null);
  }, [initialModule, DRAFT_KEY, setMod, setSavedMod]);

  useEffect(() => {
    if (!mod) return;
    const currentStr = JSON.stringify(mod);
    const initialStr = JSON.stringify(initialModule);

    if (currentStr !== initialStr) {
      localStorage.setItem(DRAFT_KEY, currentStr);
    } else {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [mod, initialModule, DRAFT_KEY]);

  const { user } = useAuth();
  const deleteTopicMutation = useDeleteTopic();
  const deleteTaskMutation = useDeleteTask();
  const saveModule = useSaveModule({
    mutationConfig: {
      onSuccess: () => {
        if (mod) {
          onSave(mod);
          setSavedMod(mod);
        }
        localStorage.removeItem(DRAFT_KEY);
        toast.success("Module saved successfully");
      },
      onError: (error: any) => {
        const message = error?.message || "Failed to save module";
        if (
          message.toLowerCase().includes("unsafe mdx") ||
          message.toLowerCase().includes("disallowed")
        ) {
          toast.error("Unsafe MDX Content Detected", {
            description: message,
          });
        } else {
          toast.error("Failed to save module", {
            description: message,
          });
        }
      },
    }
  });

  const saving = saveModule.isPending;
  const allModuleTaskIds = useMemo(() => (mod?.topics || []).flatMap(t => (t.tasks || []).map(tsk => tsk.id)), [mod?.topics]);

  const handleSaveToDatabase = () => {
    if (mod) saveModule.mutate({ mod, userId: user?.id });
  };

  const removeTaskState = (topicIndex: number, taskIndex: number) => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = [...(prev.topics || [])];
      const tasks = [...(newTopics[topicIndex].tasks || [])];
      tasks.splice(taskIndex, 1);
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const removeTask = (topicIndex: number, taskIndex: number) => {
    const taskToDelete = mod?.topics?.[topicIndex]?.tasks?.[taskIndex];
    if (taskToDelete) {
      deleteTaskMutation.mutate(taskToDelete.id);
    }
    removeTaskState(topicIndex, taskIndex);
  };

  const deleteTopicState = (index: number) => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = (prev.topics || []).filter((_, i) => i !== index);
      return { ...prev, topics: newTopics };
    });
    if (activeTab === index) setActiveTab('config');
    else if (typeof activeTab === 'number' && activeTab > index) setActiveTab(activeTab - 1);
  };

  const deleteTopic = (index: number) => {
    const topicToDelete = mod?.topics?.[index];
    if (!topicToDelete) return;

    deleteTopicMutation.mutate(topicToDelete.id);
    deleteTopicState(index);
  };

  const addTopic = () => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const topicId = `topic_${nanoid(10)}`;
      const newTopic: Topic = {
        id: topicId,
        moduleId: prev.id,
        title: "New Topic",
        content: "Explain the concept here...",
        orderIndex: (prev.topics || []).length,
        addTerminalByDefault: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: null,
        updatedBy: null,
        xpReward: 0,
        tasks: []
      };
      const updatedTopics = [...(prev.topics || []), newTopic];
      setActiveTab(updatedTopics.length - 1);
      return { ...prev, topics: updatedTopics };
    });
  };

  const updateTopic = <K extends keyof Topic>(index: number, field: K, value: Topic[K]) => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = [...(prev.topics || [])];
      newTopics[index] = { ...newTopics[index], [field]: value };
      return { ...prev, topics: newTopics };
    });
  };

  const updateTask = <K extends keyof Task>(topicIndex: number, taskIndex: number, field: K, value: Task[K]) => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = [...(prev.topics || [])];
      if (!newTopics[topicIndex]?.tasks) return prev;
      const tasks = [...newTopics[topicIndex].tasks];

      if (field === 'id') {
        tasks[taskIndex] = { ...tasks[taskIndex], id: value as string };
        tasks[taskIndex].verifyCommand = tasks[taskIndex].verifyCommand?.replace(/"id":"[^"]+"/, `"id":"${String(value)}"`) ?? null;
      }
      else {
        tasks[taskIndex] = { ...tasks[taskIndex], [field]: value };
      }

      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const updateTaskFields = (topicIndex: number, taskIndex: number, fields: Partial<Task>) => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = [...(prev.topics || [])];
      if (!newTopics[topicIndex]?.tasks) return prev;
      const tasks = [...newTopics[topicIndex].tasks];

      tasks[taskIndex] = { ...tasks[taskIndex], ...fields };
      if (fields.id) {
        tasks[taskIndex].verifyCommand = tasks[taskIndex].verifyCommand?.replace(/"id":"[^"]+"/, `"id":"${String(fields.id)}"`) ?? null;
      }

      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const addTaskToTopic = (topicIndex: number) => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = [...(prev.topics || [])];
      const topic = newTopics[topicIndex];
      const tasks = [...(topic.tasks || [])];
      tasks.push(createDefaultTask(topic.id, tasks.length));
      newTopics[topicIndex] = { ...topic, tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const moveTask = (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => {
    setMod((prev: ModuleData | null) => {
      if (!prev) return prev;
      const newTopics = [...(prev.topics || [])];
      const tasks = [...(newTopics[topicIndex].tasks || [])];
      if (direction === 'up' && taskIndex === 0) return prev;
      if (direction === 'down' && taskIndex === tasks.length - 1) return prev;
      const swapIndex = direction === 'up' ? taskIndex - 1 : taskIndex + 1;
      [tasks[taskIndex], tasks[swapIndex]] = [tasks[swapIndex], tasks[taskIndex]];
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const moveTopic = (index: number, direction: 'up' | 'down') => {
    setMod((prev: ModuleData | null) => {
      if (!prev?.topics) return prev;
      if (direction === 'up' && index === 0) return prev;
      if (direction === 'down' && index === prev.topics.length - 1) return prev;

      const newTopics = [...prev.topics];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      [newTopics[index], newTopics[swapIndex]] = [newTopics[swapIndex], newTopics[index]];

      if (activeTab === index) setActiveTab(swapIndex);
      else if (activeTab === swapIndex) setActiveTab(index);

      return { ...prev, topics: newTopics };
    });
  };

  return {
    mod: mod || initialModule,
    setMod,
    activeTab,
    setActiveTab,
    activeTopicTab,
    setActiveTopicTab,
    addTopic,
    updateTopic,
    updateTask,
    updateTaskFields,
    addTaskToTopic,
    moveTask,
    moveTopic,
    saving,
    allModuleTaskIds,
    handleSaveToDatabase,
    removeTask,
    deleteTopic,
    initialModule,
  };
}
