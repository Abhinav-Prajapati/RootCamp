import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

import { getModulesQueryOptions } from './get-modules';
// removed getPublishedModulesQueryOptions

// 1. Mutator function
export const deleteModule = async (id: string) => {
  const res = await apiClient.api.modules[':id'].$delete({ param: { id } });
  if (!res.ok) throw new Error('Failed to delete module');
  return res.json();
};

// 2. Custom Hook configuration
type UseDeleteModuleOptions = {
  mutationConfig?: MutationConfig<typeof deleteModule>;
};

// 3. Custom Hook implementation
export const useDeleteModule = ({ mutationConfig }: UseDeleteModuleOptions = {}) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: deleteModule,
    onSuccess: (...args) => {
      // Automatically invalidate the modules query so UI updates instantly
      queryClient.invalidateQueries({
        queryKey: getModulesQueryOptions().queryKey,
      });

      // Call the component's onSuccess if provided
      onSuccess?.(...args);
    },
    ...restConfig, // Spread remaining configs (e.g., onError, onSettled)
  });
};