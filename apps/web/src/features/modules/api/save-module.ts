import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

import type { ModuleData } from '../types';
import { getModuleBySlugQueryOptions } from './get-module-by-slug';
import { getModulesQueryOptions } from './get-modules';
import { getPublishedModulesQueryOptions } from './get-published-modules';

export type SaveModuleDTO = {
  mod: ModuleData;
  userId?: string;
};

export const saveModuleFull = async ({ mod }: SaveModuleDTO) => {
  const res = await apiClient.api.modules[':id'].$put({
    param: { id: mod.id },
    json: mod,
  } as any);
  if (!res.ok) {
    const errorData = (await res.json().catch(() => null)) as any;
    const errorMessage = errorData?.error?.message || 'Failed to save module';
    throw new Error(errorMessage);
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