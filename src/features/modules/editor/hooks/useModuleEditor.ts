/**
 * @file useModuleEditor.ts
 * @description Orchestrates all business logic for the ModuleEditor view.
 * Combines editor state management with API mutations (save, delete topic/task).
 */

import { useAuth } from '@/providers/auth';
import { useSaveModule, useDeleteTopic, useDeleteTask } from '../../api';
import { useModuleEditorState } from './useModuleEditorState';
import type { ModuleData } from '../../types';

interface UseModuleEditorOptions {
  initialModule: ModuleData;
  onSave: (m: ModuleData) => void;
}

export function useModuleEditor({ initialModule, onSave }: UseModuleEditorOptions) {
  const editorState = useModuleEditorState(initialModule);
  const { mod, removeTaskState, deleteTopicState } = editorState;

  const { user } = useAuth();
  const deleteTopicMutation = useDeleteTopic();
  const deleteTaskMutation = useDeleteTask();
  const saveModule = useSaveModule({
    mutationConfig: {
      onSuccess: () => {
        onSave(mod);
      }
    }
  });

  const saving = saveModule.isPending;

  const allModuleTaskIds = (mod.topics || []).flatMap(t => (t.tasks || []).map(tsk => tsk.id));

  const handleSaveToDatabase = () => {
    saveModule.mutate({ mod, userId: user?.id });
  };

  const removeTask = (topicIndex: number, taskIndex: number) => {
    if (confirm('Delete this task? This cannot be undone.')) {
      const taskToDelete = mod.topics?.[topicIndex]?.tasks?.[taskIndex];
      if (taskToDelete) {
        deleteTaskMutation.mutate(taskToDelete.id);
      }
      removeTaskState(topicIndex, taskIndex);
    }
  };

  const deleteTopic = (index: number) => {
    const topicToDelete = mod.topics?.[index];
    if (!topicToDelete) return;

    if (confirm(`Delete topic "${topicToDelete.title}" completely? This cannot be undone.`)) {
      deleteTopicMutation.mutate(topicToDelete.id);
      deleteTopicState(index);
    }
  };

  return {
    ...editorState,
    saving,
    allModuleTaskIds,
    handleSaveToDatabase,
    removeTask,
    deleteTopic,
    initialModule,
  };
}
