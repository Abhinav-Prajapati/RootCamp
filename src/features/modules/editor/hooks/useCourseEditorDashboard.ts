/**
 * @file useCourseEditorDashboard.ts
 * @description Encapsulates all business logic for the CourseEditorDashboard view:
 * editing state, API queries/mutations, and action handlers with URL routing.
 */

import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/providers/auth';

import { useCreateDraftModule, useDeleteModule,useModules } from '../../api';
import type { ModuleData } from '../../types';
import { useEditorUIStore } from '../store/editor-ui-store';

export function useCourseEditorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams();

  const editingModule = useEditorUIStore(s => s.editingModule);
  const setEditingModule = useEditorUIStore(s => s.setEditingModule);

  const { data: modules = [], isLoading: loading } = useModules();

  // Sync URL slug with local store
  useEffect(() => {
    if (slug && modules.length > 0) {
      // If we have a slug and the store doesn't match, load the module into the store
      if (!editingModule || editingModule.slug !== slug) {
        const modFromUrl = modules.find(m => m.slug === slug);
        if (modFromUrl) {
          setEditingModule(modFromUrl);
        } else {
          // Slug not found, redirect to main dashboard
          navigate('/admin-dashboard/courses', { replace: true });
        }
      }
    } else if (!slug && editingModule) {
      // Navigated back to dashboard, clear the store
      setEditingModule(null);
    }
  }, [slug, modules, editingModule, setEditingModule, navigate]);

  const createDraftModule = useCreateDraftModule({
    mutationConfig: {
      onSuccess: (data) => {
        setEditingModule(data);
        navigate(`/admin-dashboard/courses/edit/${data.slug}`);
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
      // If we are currently editing the deleted module, navigate away
      if (editingModule?.id === id) {
        navigate('/admin-dashboard/courses');
      }
    }
  };

  const startEditing = (mod: ModuleData) => {
    navigate(`/admin-dashboard/courses/edit/${mod.slug}`);
  };

  const handleSave = (updatedMod: ModuleData) => {
    setEditingModule(updatedMod);
    // In case the slug was changed during edit, update the URL without pushing a new history state
    if (updatedMod.slug !== slug) {
      navigate(`/admin-dashboard/courses/edit/${updatedMod.slug}`, { replace: true });
    }
  };

  const handleCancelEdit = () => {
    navigate('/admin-dashboard/courses');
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
