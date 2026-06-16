import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export const deleteTask = async (id: string) => {
  const res = await apiClient.api.modules.tasks[':id'].$delete({ param: { id } });
  if (!res.ok) throw new Error('Failed to delete task');
  return res.json();
};

type UseDeleteTaskOptions = {
  mutationConfig?: MutationConfig<typeof deleteTask>;
};

export const useDeleteTask = ({ mutationConfig }: UseDeleteTaskOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: deleteTask,
  });
};