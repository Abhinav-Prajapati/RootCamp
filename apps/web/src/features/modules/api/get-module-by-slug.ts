import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';
import type { ModuleData, Topic } from '../types';

export const getModuleBySlug = async (slug: string): Promise<{ modData: ModuleData; topicsData: Topic[] }> => {
  const res = await apiClient.api.modules[':slug'].$get({ param: { slug } });
  if (!res.ok) throw new Error('Module not found');
  const data = await res.json();
  return { modData: data as unknown as ModuleData, topicsData: (data as any).topics ?? [] };
};

export const getModuleBySlugQueryOptions = (slug: string) => {
  return queryOptions({
    queryKey: ['module', slug],
    queryFn: () => getModuleBySlug(slug),
    enabled: !!slug,
  });
};

type UseModuleBySlugOptions = {
  slug: string;
  queryConfig?: QueryConfig<typeof getModuleBySlug>;
};

export const useModuleBySlug = ({ slug, queryConfig }: UseModuleBySlugOptions) => {
  return useQuery({
    ...getModuleBySlugQueryOptions(slug),
    ...queryConfig,
  });
};