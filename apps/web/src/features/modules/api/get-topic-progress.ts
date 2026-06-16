import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export const getTopicProgress = async (): Promise<Record<string, string>> => {
  const res = await apiClient.api.progress.user.topics.$get();
  if (!res.ok) throw new Error('Failed to fetch topic progress');
  return await res.json() as Record<string, string>;
};

export const getTopicProgressQueryOptions = (userId: string) => {
  return queryOptions({
    queryKey: ['topicProgress', userId],
    queryFn: () => getTopicProgress(),
    enabled: !!userId,
  });
};

type UseTopicProgressOptions = {
  userId?: string;
  queryConfig?: QueryConfig<typeof getTopicProgress>;
};

export const useTopicProgress = ({ userId, queryConfig }: UseTopicProgressOptions) => {
  return useQuery({
    ...getTopicProgressQueryOptions(userId!),
    ...queryConfig,
  });
};
