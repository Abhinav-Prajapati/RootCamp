import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
// removed apiClient

import type { ModuleData } from '../types';
import { getModuleBySlugQueryOptions } from './get-module-by-slug';
import { getModulesQueryOptions } from './get-modules';
import { getPublishedModulesQueryOptions } from './get-published-modules';

export type SaveModuleDTO = {
  mod: ModuleData;
  userId?: string;
};

export const saveModuleFull = async ({ mod }: SaveModuleDTO) => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787';
  const res = await fetch(`${apiUrl}/api/modules/${mod.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mod),
    credentials: 'include'
  });
  if (!res.ok) {
    throw new Error('Failed to save module');
  }
  return res.json();
};

type UseSaveModuleOptions = {
  mutationConfig?: MutationConfig<typeof saveModuleFull>;
};

export const useSaveModule = ({ mutationConfig }: UseSaveModuleOptions = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: saveModuleFull,
    onSuccess: (...args) => {
      // args array is [data, variables, context]
      const variables = args[1];

      // Keep everything in sync globally
      queryClient.invalidateQueries({ queryKey: getModulesQueryOptions().queryKey });
      queryClient.invalidateQueries({ queryKey: getPublishedModulesQueryOptions().queryKey });
      queryClient.invalidateQueries({ queryKey: getModuleBySlugQueryOptions(variables.mod.slug).queryKey });

      onSuccess?.(...args);
    },
    ...restConfig,
  });
};