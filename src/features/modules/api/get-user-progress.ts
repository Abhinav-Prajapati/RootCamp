import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

export const getUserProgress = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_progress')
    .select('task_id, status')
    .eq('user_id', userId);

  if (error) throw error;

  const userProgress: Record<string, 'passed' | 'failed'> = {};
  if (data) {
    data.forEach((p: any) => {
      userProgress[p.task_id] = p.status as 'passed' | 'failed';
    });
  }
  return userProgress;
};

export const getUserProgressQueryOptions = (userId: string) => {
  return queryOptions({
    queryKey: ['userProgress', userId],
    queryFn: () => getUserProgress(userId),
    enabled: !!userId,
  });
};

type UseUserProgressOptions = {
  userId?: string;
  queryConfig?: QueryConfig<typeof getUserProgress>;
};

export const useUserProgress = ({ userId, queryConfig }: UseUserProgressOptions) => {
  return useQuery({
    // We pass userId! here because the query is disabled if userId is falsy via the queryOptions
    ...getUserProgressQueryOptions(userId!),
    ...queryConfig,
  });
};