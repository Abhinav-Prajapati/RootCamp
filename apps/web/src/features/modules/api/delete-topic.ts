import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export const deleteTopic = async (id: string) => {
  const res = await apiClient.api.modules.topics[':id'].$delete({ param: { id } });
  if (!res.ok) throw new Error('Failed to delete topic');
  return res.json();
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