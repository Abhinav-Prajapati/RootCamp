import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

import { getUserProgressQueryOptions } from './get-user-progress';

export type SaveUserProgressDTO = {
  userId: string;
  taskId: string;
  status: 'passed' | 'failed';
};

export const saveUserProgress = async ({ userId, taskId, status }: SaveUserProgressDTO) => {
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      task_id: taskId,
      status: status
    }, { onConflict: 'user_id, task_id' });

  if (error) throw error;
};

type UseSaveUserProgressOptions = {
  mutationConfig?: MutationConfig<typeof saveUserProgress>;
};

export const useSaveUserProgress = ({ mutationConfig }: UseSaveUserProgressOptions = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: saveUserProgress,
    onSuccess: (...args) => {
      const variables = args[1];
      queryClient.invalidateQueries({
        queryKey: getUserProgressQueryOptions(variables.userId).queryKey
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};