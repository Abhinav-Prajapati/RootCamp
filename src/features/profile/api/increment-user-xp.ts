import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { MutationConfig } from '@/lib/react-query';

export type IncrementUserXpDTO = {
  userId: string;
  taskId: string;
  xpAmount: number;
};

export const incrementUserXp = async ({ userId, taskId, xpAmount }: IncrementUserXpDTO) => {
  const { data, error } = await supabase.rpc('increment_user_xp', {
    p_user_id: userId,
    p_task_id: taskId,
    p_xp_amount: xpAmount,
  } as any); // Cast to any to handle function overload

  if (error) throw error;
  return data as boolean; // Returns boolean - true if XP was awarded, false if already awarded
};

type UseIncrementUserXpOptions = {
  mutationConfig?: MutationConfig<typeof incrementUserXp>;
};

export const useIncrementUserXp = ({ mutationConfig }: UseIncrementUserXpOptions = {}) => {
  return useMutation({
    mutationFn: incrementUserXp,
    ...mutationConfig,
  });
};
