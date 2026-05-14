import { useState, useEffect } from 'react';
import type { ModuleData, Topic, Task } from '../../types';

export const generateTaskId = (title: string) => {
  return title.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '');
};

export function createDefaultTask(topicId: string, taskCount: number): Task & { _ui_key?: string } {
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

export function useModuleEditorState(initialModule: ModuleData) {
  const DRAFT_KEY = `rootcamp_module_draft_${initialModule.id}`;

  const [mod, setMod] = useState<ModuleData>(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed && parsed.id === initialModule.id) return parsed;
      } catch (e) {
        console.error("Failed to parse draft", e);
      }
    }
    return initialModule;
  });

  const [activeTab, setActiveTab] = useState<'config' | number>('config');

  useEffect(() => {
    const currentStr = JSON.stringify(mod);
    const initialStr = JSON.stringify(initialModule);

    if (currentStr !== initialStr) {
      localStorage.setItem(DRAFT_KEY, currentStr);
    } else {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [mod, initialModule, DRAFT_KEY]);

  useEffect(() => {
    setMod(initialModule);
    localStorage.removeItem(DRAFT_KEY);
  }, [initialModule, DRAFT_KEY]);

  const addTopic = () => {
    setMod(prev => {
      const topicId = `topic_${(prev.topics || []).length + 1}_${Math.random().toString(36).slice(2, 6)}`;
      const newTopic: Topic = {
        id: topicId,
        module_id: prev.id,
        title: "New Topic",
        content: "Explain the concept here...\n\n```bash\n# Code example here\n```",
        order_index: (prev.topics || []).length,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: null,
        updated_by: null,
        tasks: [createDefaultTask(topicId, 0)]
      };
      const updatedTopics = [...(prev.topics || []), newTopic];
      setActiveTab(updatedTopics.length - 1);
      return { ...prev, topics: updatedTopics };
    });
  };

  const updateTopic = (index: number, field: keyof Topic, value: any) => {
    setMod(prev => {
      const newTopics = [...(prev.topics || [])];
      newTopics[index] = { ...newTopics[index], [field]: value };
      return { ...prev, topics: newTopics };
    });
  };

  const updateTask = (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => {
    setMod(prev => {
      const newTopics = [...(prev.topics || [])];
      if (!newTopics[topicIndex]?.tasks) return prev;
      const tasks = [...newTopics[topicIndex].tasks];

      if (field === 'title') {
        const newTitle = value;
        const newId = generateTaskId(newTitle) || 'untitled-task';
        tasks[taskIndex] = { ...tasks[taskIndex], title: newTitle, id: newId };
        tasks[taskIndex].verify_command = tasks[taskIndex].verify_command?.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${newId}\"`) ?? null;
      }
      else if (field === 'id') {
        tasks[taskIndex] = { ...tasks[taskIndex], id: value };
        tasks[taskIndex].verify_command = tasks[taskIndex].verify_command?.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${value}\"`) ?? null;
      }
      else {
        tasks[taskIndex] = { ...tasks[taskIndex], [field]: value };
      }

      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const addTaskToTopic = (topicIndex: number) => {
    setMod(prev => {
      const newTopics = [...(prev.topics || [])];
      const topic = newTopics[topicIndex];
      const tasks = [...(topic.tasks || [])];
      tasks.push(createDefaultTask(topic.id, tasks.length));
      newTopics[topicIndex] = { ...topic, tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const removeTaskState = (topicIndex: number, taskIndex: number) => {
    setMod(prev => {
      const newTopics = [...(prev.topics || [])];
      const tasks = [...(newTopics[topicIndex].tasks || [])];
      tasks.splice(taskIndex, 1);
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      return { ...prev, topics: newTopics };
    });
  };

  const moveTask = (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => {
    setMod(prev => {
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
    setMod(prev => {
      if (!prev.topics) return prev;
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

  const deleteTopicState = (index: number) => {
    setMod(prev => {
      const newTopics = (prev.topics || []).filter((_, i) => i !== index);
      return { ...prev, topics: newTopics };
    });
    if (activeTab === index) setActiveTab('config');
    else if (typeof activeTab === 'number' && activeTab > index) setActiveTab(activeTab - 1);
  };

  return {
    mod,
    setMod,
    activeTab,
    setActiveTab,
    addTopic,
    updateTopic,
    updateTask,
    addTaskToTopic,
    removeTaskState,
    moveTask,
    moveTopic,
    deleteTopicState
  };
}
