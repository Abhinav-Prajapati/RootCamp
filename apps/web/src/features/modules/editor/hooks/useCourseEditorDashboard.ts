/**
 * @file useCourseEditorDashboard.ts
 * @description Encapsulates all business logic for the CourseEditorDashboard view:
 * editing state, API queries/mutations, and action handlers with URL routing.
 *
 * The "which module is being edited" question is answered by the URL slug
 * combined with the fetched modules list — NOT by a separate store field.
 * The store's `mod` field is the single working copy used by the editor.
 */

import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/providers/auth';

import { useCreateDraftModule, useDeleteModule, useModuleBySlug, useModules } from '../../api';
import type { ModuleData } from '../../types';
import { useEditorUIStore } from '../store/editor-ui-store';

export function useCourseEditorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams();

  const mod = useEditorUIStore(s => s.mod);
  const setMod = useEditorUIStore(s => s.setMod);

  const { data: modules = [], isLoading: modulesLoading } = useModules();
  const { data: moduleRawData, isLoading: detailLoading } = useModuleBySlug({
    slug: slug || '',
    queryConfig: {
      enabled: !!slug,
    },
  });

  const loading = modulesLoading || (!!slug && detailLoading);

  const editingModule = useMemo(() => {
    if (!slug || !moduleRawData) return null;
    const { modData, topicsData } = moduleRawData;
    return {
      ...modData,
      topics: topicsData || [],
    };
  }, [slug, moduleRawData]);

  useEffect(() => {
    if (editingModule) {
      document.title = `Editing: ${editingModule.title} | RootCamp`;
    } else {
      document.title = 'Module Editor | RootCamp';
    }
    return () => { document.title = 'RootCamp'; };
  }, [editingModule?.title]);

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
    setMod(updatedMod);
    if (updatedMod.slug !== slug) {
      navigate(`/edit/${updatedMod.slug}`, { replace: true });
    }
  };

  const handleCancelEdit = () => {
    navigate('/edit');
  };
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

