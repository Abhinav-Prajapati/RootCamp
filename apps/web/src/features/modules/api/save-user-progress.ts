import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { toast } from 'sonner';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';
import { getUserProgressQueryOptions } from './get-user-progress';

export type SaveUserProgressDTO = {
  userId: string;
  taskId: string;
  status: 'passed' | 'failed';
};

const SaveProgressSchema = z.object({
  taskId: z.string().min(1, 'Task ID is required'),
  status: z.enum(['passed', 'failed']),
});

export const saveUserProgress = async ({ taskId, status }: SaveUserProgressDTO) => {
  SaveProgressSchema.parse({ taskId, status });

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
  const { onSuccess, onError, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: saveUserProgress,
    onSuccess: (...args) => {
      const variables = args[1];
      queryClient.invalidateQueries({
        queryKey: getUserProgressQueryOptions(variables.userId).queryKey
      });
      onSuccess?.(...args);
    },
    onError: (error, ...args) => {
      if (error instanceof z.ZodError) {
        toast.error((error as any).errors[0].message);
      } else {
        toast.error('Failed to save task progress');
      }
      onError?.(error, ...args);
    },
    ...restConfig,
  });
};