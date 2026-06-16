import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';
import type { ModuleData } from '../types';

export type ModuleWithCreator = ModuleData & {
  creator_profile?: {
    name: string | null;
    avatar_url: string | null;
  } | null;
};

export const getPublishedModules = async (): Promise<ModuleWithCreator[]> => {
  const res = await apiClient.api.modules.$get({ query: { published: 'true' } });
  if (!res.ok) throw new Error('Failed to fetch published modules');
  const data = await res.json();
  return data as unknown as ModuleWithCreator[];
};

export const getPublishedModulesQueryOptions = () => {
  return queryOptions({
    queryKey: ['publishedModules'],
    queryFn: () => getPublishedModules(),
  });
};

type UsePublishedModulesOptions = {
  queryConfig?: QueryConfig<typeof getPublishedModules>;
};

export const usePublishedModules = ({ queryConfig }: UsePublishedModulesOptions = {}) => {
  return useQuery({
    ...getPublishedModulesQueryOptions(),
    ...queryConfig,
  });
};