import { queryOptions, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { QueryConfig } from '@/lib/react-query';

export const getTopicProgress = async (userId: string) => {
  const { data, error } = await supabase
    .from('topic_progress')
    .select('topic_id, status')
    .eq('user_id', userId);

  if (error) throw error;

  const topicProgress: Record<string, string> = {};
  if (data) {
    data.forEach((p: any) => {
      topicProgress[p.topic_id] = p.status;
    });
  }
  return topicProgress;
};

export const getTopicProgressQueryOptions = (userId: string) => {
  return queryOptions({
    queryKey: ['topicProgress', userId],
    queryFn: () => getTopicProgress(userId),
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
