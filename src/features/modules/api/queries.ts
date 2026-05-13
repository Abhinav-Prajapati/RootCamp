import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAllModules, fetchPublishedModules, fetchModuleBySlug, createDraftModule, deleteModule, saveModuleFull } from './modules-api';
import { fetchUserProgress, saveUserProgress } from './progress-api';
import type { ModuleData } from '../types';

export const queryKeys = {
  modules: ['modules'] as const,
  publishedModules: ['publishedModules'] as const,
  moduleBySlug: (slug: string) => ['module', slug] as const,
  userProgress: (userId: string) => ['userProgress', userId] as const,
};

export function useAllModules() {
  return useQuery({
    queryKey: queryKeys.modules,
    queryFn: fetchAllModules,
  });
}

export function usePublishedModules() {
  return useQuery({
    queryKey: queryKeys.publishedModules,
    queryFn: fetchPublishedModules,
  });
}

export function useModuleBySlug(slug: string, enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.moduleBySlug(slug),
    queryFn: () => fetchModuleBySlug(slug),
    enabled: enabled && !!slug,
  });
}

export function useUserProgress(userId: string | undefined) {
  return useQuery({
    queryKey: userId ? queryKeys.userProgress(userId) : [],
    queryFn: () => fetchUserProgress(userId!),
    enabled: !!userId,
  });
}

export function useCreateDraftModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => createDraftModule(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modules });
    },
  });
}

export function useDeleteModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteModule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modules });
      queryClient.invalidateQueries({ queryKey: queryKeys.publishedModules });
    },
  });
}

export function useSaveModuleFull() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ mod, userId }: { mod: ModuleData; userId?: string }) => saveModuleFull(mod, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.modules });
      queryClient.invalidateQueries({ queryKey: queryKeys.publishedModules });
      queryClient.invalidateQueries({ queryKey: queryKeys.moduleBySlug(variables.mod.slug) });
    },
  });
}

export function useSaveUserProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, taskId, status }: { userId: string; taskId: string; status: 'passed' | 'failed' }) =>
      saveUserProgress(userId, taskId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.userProgress(variables.userId) });
    },
  });
}
