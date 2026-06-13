import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

export const deleteTopic = async (id: string): Promise<void> => {
  const { error } = await supabase.from('topics').delete().eq('id', id);
  if (error) throw error;
};

type UseDeleteTopicOptions = {
  mutationConfig?: MutationConfig<typeof deleteTopic>;
};

export const useDeleteTopic = ({ mutationConfig }: UseDeleteTopicOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['topics'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: deleteTopic,
  });
};