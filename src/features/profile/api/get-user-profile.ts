import { queryOptions, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { QueryConfig } from '@/lib/react-query';
import type { UserProfile } from '../types';

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
};

export const getUserProfileQueryOptions = (userId: string) => {
  return queryOptions({
    queryKey: ['userProfile', userId],
    queryFn: () => getUserProfile(userId),
    enabled: !!userId,
  });
};

type UseUserProfileOptions = {
  userId: string;
  queryConfig?: QueryConfig<typeof getUserProfile>;
};

export const useUserProfile = ({ userId, queryConfig }: UseUserProfileOptions) => {
  return useQuery({
    ...getUserProfileQueryOptions(userId),
    ...queryConfig,
  });
};
