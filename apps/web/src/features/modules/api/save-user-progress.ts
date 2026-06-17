import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';
import { getUserProgressQueryOptions } from './get-user-progress';

export type SaveUserProgressDTO = {
  userId: string;
  taskId: string;
  status: 'passed' | 'failed';
};

export const saveUserProgress = async ({ taskId, status }: SaveUserProgressDTO) => {
  const res = await apiClient.api.progress.task[':taskId'].complete.$post({
    param: { taskId },
    json: { status },
  } as any);

  if (!res.ok) throw new Error('Failed to save progress');
  return res.json();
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