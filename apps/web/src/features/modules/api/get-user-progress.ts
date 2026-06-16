import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export const getUserProgress = async (): Promise<Record<string, 'passed' | 'failed'>> => {
  const res = await apiClient.api.progress.user.tasks.$get();
  if (!res.ok) throw new Error('Failed to fetch user progress');
  const data = await res.json() as Record<string, string>;
  const progressMap: Record<string, 'passed' | 'failed'> = {};
  for (const [taskId, status] of Object.entries(data)) {
    progressMap[taskId] = status as 'passed' | 'failed';
  }
  return progressMap;
};

export const getUserProgressQueryOptions = (userId: string) => {
  return queryOptions({
    queryKey: ['userProgress', userId],
    queryFn: () => getUserProgress(),
    enabled: !!userId,
  });
};

type UseUserProgressOptions = {
  userId?: string;
  queryConfig?: QueryConfig<typeof getUserProgress>;
};

export const useUserProgress = ({ userId, queryConfig }: UseUserProgressOptions) => {
  return useQuery({
    ...getUserProgressQueryOptions(userId!),
    ...queryConfig,
  });
};