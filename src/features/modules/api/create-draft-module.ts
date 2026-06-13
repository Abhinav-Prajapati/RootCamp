import { useMutation, useQueryClient } from '@tanstack/react-query';
import { nanoid } from 'nanoid';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

import { getModulesQueryOptions } from './get-modules';

export const createDraftModule = async (userId: string) => {
  const nano = nanoid(10).toLowerCase();
  const newId = `module_${nano}`;
  const slug = `new-module-${nano}`;

  const { data, error } = await supabase
    .from('modules')
    .insert({
      id: newId,
      slug: slug,
      title: "New Unnamed Mission",
      difficulty: "Easy",
      type: "GUIDED",
      created_by: userId
    })
    .select('*, topics(*, tasks(*))')
    .single();

  if (error) throw error;
  return data;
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