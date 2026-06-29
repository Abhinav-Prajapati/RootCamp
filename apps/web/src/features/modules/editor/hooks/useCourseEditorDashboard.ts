/**
 * @file useCourseEditorDashboard.ts
 * @description Encapsulates all business logic for the CourseEditorDashboard view:
 * editing state, API queries/mutations, and action handlers with URL routing.
 *
 * The "which module is being edited" question is answered by the URL slug
 * combined with the fetched modules list — NOT by a separate store field.
 * The store's `mod` field is the single working copy used by the editor.
 */

import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/providers/auth';

import { useCreateDraftModule, useDeleteModule, useModules } from '../../api';
import type { ModuleData } from '../../types';
import { useEditorUIStore } from '../store/editor-ui-store';

export function useCourseEditorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams();

  const mod = useEditorUIStore(s => s.mod);
  const setMod = useEditorUIStore(s => s.setMod);

  const { data: modules = [], isLoading: loading } = useModules();

  // Derive the module to edit from the URL slug + server data.
  // This is the initial snapshot passed to <ModuleEditor> as its starting point.
  const editingModule = useMemo(() => {
    if (!slug || modules.length === 0) return null;
    return modules.find(m => m.slug === slug) ?? null;
  }, [slug, modules]);

  const createDraftModule = useCreateDraftModule();
  const deleteModule = useDeleteModule();

  const handleCreateModule = () => {
    if (!user) return;
    createDraftModule.mutate(user.id);
  };

  const confirmDeleteModule = (id: string) => {
    deleteModule.mutate(id);
    if (mod?.id === id) {
      navigate('/edit');
    }
  };

  const startEditing = (moduleData: ModuleData) => {
    navigate(`/edit/${moduleData.slug}`);
  };

  const handleSave = (updatedMod: ModuleData) => {
    // Update the working copy in the store so the editor reflects saved state.
    setMod(updatedMod);
    // If the slug changed during edit, update the URL without pushing history.
    if (updatedMod.slug !== slug) {
      navigate(`/edit/${updatedMod.slug}`, { replace: true });
    }
  };

  const handleCancelEdit = () => {
    navigate('/edit');
  };

  // Filter modules for the editor dashboard:
  // Admin and creator roles can see all modules.
  // Normal users can only see the modules they created.
  const displayModules = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'creator') {
      return modules;
    }
    return modules.filter((m) => m.createdBy === user.id);
  }, [modules, user]);

  return {
    editingModule,
    modules: displayModules,
    loading,
    handleCreateModule,
    confirmDeleteModule,
    startEditing,
    handleSave,
    handleCancelEdit,
  };
}

