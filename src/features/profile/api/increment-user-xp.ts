import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { MutationConfig } from '@/lib/react-query';

export type IncrementUserXpDTO = {
  userId: string;
  taskId: string;
};

export const incrementUserXp = async ({ userId, taskId }: IncrementUserXpDTO) => {
  const { data, error } = await supabase.rpc('increment_user_xp', {
    p_user_id: userId,
    p_task_id: taskId,
  })

  if (error) throw error;
  // Returns boolean - true if XP was awarded, false if already awarded
  return data as boolean;
};

type UseIncrementUserXpOptions = {
  mutationConfig?: MutationConfig<typeof incrementUserXp>;
};

export const useIncrementUserXp = ({ mutationConfig }: UseIncrementUserXpOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: incrementUserXp,
  });
};
