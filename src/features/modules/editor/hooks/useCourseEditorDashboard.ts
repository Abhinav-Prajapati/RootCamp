/**
 * @file useCourseEditorDashboard.ts
 * @description Encapsulates all business logic for the CourseEditorDashboard view:
 * editing state, API queries/mutations, and action handlers.
 */

import { useAuth } from '@/providers/auth';
import { useModules, useCreateDraftModule, useDeleteModule } from '../../api';
import { useEditorUIStore } from '../store/editor-ui-store';
import type { ModuleData } from '../../types';

export function useCourseEditorDashboard() {
  const { user } = useAuth();
  const editingModule = useEditorUIStore(s => s.editingModule);
  const setEditingModule = useEditorUIStore(s => s.setEditingModule);

  const { data: modules = [], isLoading: loading } = useModules();
  const createDraftModule = useCreateDraftModule({
    mutationConfig: {
      onSuccess: (data) => {
        setEditingModule(data);
      }
    }
  });
  const deleteModule = useDeleteModule();

  const handleCreateModule = () => {
    if (!user) return;
    createDraftModule.mutate(user.id);
  };

  const handleDeleteModule = (id: string, title: string) => {
    if (confirm(`Are you sure you want to permanently delete the mission "${title}"? This cannot be undone.`)) {
      deleteModule.mutate(id);
    }
  };

  const startEditing = (mod: ModuleData) => {
    setEditingModule(mod);
  };

  const handleSave = (updatedMod: ModuleData) => {
    setEditingModule(updatedMod);
  };

  const handleCancelEdit = () => {
    setEditingModule(null);
  };

  return {
    editingModule,
    modules,
    loading,
    handleCreateModule,
    handleDeleteModule,
    startEditing,
    handleSave,
    handleCancelEdit,
  };
}
