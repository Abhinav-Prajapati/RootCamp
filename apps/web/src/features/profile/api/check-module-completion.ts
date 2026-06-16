import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

export type CheckModuleCompletionDTO = {
  userId: string;
  moduleId: string;
};

export const checkModuleCompletion = async ({ userId, moduleId }: CheckModuleCompletionDTO) => {
  const { error } = await supabase.rpc('check_and_update_module_completion', {
    p_user_id: userId,
    p_module_id: moduleId,
  });

  if (error) throw error;
};

type UseCheckModuleCompletionOptions = {
  mutationConfig?: MutationConfig<typeof checkModuleCompletion>;
};

export const useCheckModuleCompletion = ({ mutationConfig }: UseCheckModuleCompletionOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: checkModuleCompletion,
  });
};
