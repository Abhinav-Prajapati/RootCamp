import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';
import type { ModuleData } from '../types';

// 1. Fetcher function
export const getModules = async (): Promise<ModuleData[]> => {
  const res = await apiClient.api.modules.$get();
  if (!res.ok) throw new Error('Failed to fetch modules');
  const data = (await res.json()) as any[];
  return (data || []).map((mod: any) => ({
    ...mod,
    topics: (mod.topics || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)
  }));
};

// 2. queryOptions Factory
export const getModulesQueryOptions = () => {
  return queryOptions({
    queryKey: ['modules'],
    queryFn: () => getModules(),
  });
};

// 3. Custom Hook configuration
type UseModulesOptions = {
  queryConfig?: QueryConfig<typeof getModules>;
};

// 4. Custom Hook implementation
export const useModules = ({ queryConfig }: UseModulesOptions = {}) => {
  return useQuery({
    ...getModulesQueryOptions(),
    ...queryConfig,
  });
};