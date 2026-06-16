import { queryOptions, useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';
import type { QueryConfig } from '@/lib/react-query';

export const getUserProfile = async (): Promise<any | null> => {
  const res = await apiClient.api.profile.$get();
  
  if (!res.ok) {
    if (res.status === 401 || res.status === 404) return null;
    throw new Error('Failed to fetch user profile');
  }
  
  const data = await res.json();
  return data.user;
};

const getUserProfileQueryOptions = (userId: string) => {
  return queryOptions({
    queryKey: ['userProfile', userId],
    queryFn: () => getUserProfile(),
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
