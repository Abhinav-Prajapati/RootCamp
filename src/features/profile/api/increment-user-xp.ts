import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { MutationConfig } from '@/lib/react-query';

export type IncrementUserXpDTO = {
  userId: string;
  xpAmount: number;
};

export const incrementUserXp = async ({ userId, xpAmount }: IncrementUserXpDTO) => {
  const { error } = await supabase.rpc('increment_user_xp', {
    p_user_id: userId,
    p_xp_amount: xpAmount,
  });

  if (error) throw error;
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
