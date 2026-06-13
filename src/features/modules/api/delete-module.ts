import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

import { getModulesQueryOptions } from './get-modules';

// 1. Mutator function
export const deleteModule = async (id: string): Promise<void> => {
  const { error } = await supabase.from('modules').delete().eq('id', id);
  if (error) throw error;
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