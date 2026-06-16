import { useMutation, useQueryClient } from '@tanstack/react-query';
// removed nanoid

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';
import type { ModuleData } from '../types';

import { getModulesQueryOptions } from './get-modules';

export const createDraftModule = async (): Promise<ModuleData> => {
  const res = await apiClient.api.modules.$post();
  if (!res.ok) throw new Error('Failed to create draft module');
  return (await res.json()) as unknown as ModuleData;
};

type UseCreateDraftModuleOptions = {
  mutationConfig?: MutationConfig<typeof createDraftModule>;
};

export const useCreateDraftModule = ({ mutationConfig }: UseCreateDraftModuleOptions = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createDraftModule,
    onSuccess: (data, ...args) => {
      const queryKey = getModulesQueryOptions().queryKey;
      const existing = queryClient.getQueryData(queryKey) as any[];
      if (existing) {
        queryClient.setQueryData(queryKey, [data, ...existing]);
      } else {
        queryClient.setQueryData(queryKey, [data]);
      }
      // Invalidate the generic modules list
      queryClient.invalidateQueries({ queryKey });
      onSuccess?.(data, ...args);
    },
    ...restConfig,
  });
};