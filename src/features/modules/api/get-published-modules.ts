import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

import type { ModuleData } from '../types';

export type ModuleWithCreator = ModuleData & {
  creator_profile?: {
    name: string | null;
    avatar_url: string | null;
  } | null;
};

export const getPublishedModules = async (): Promise<ModuleWithCreator[]> => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(tasks(id)), creator_profile:profiles!created_by(name, avatar_url)')
    .eq('is_published', true)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []) as unknown as ModuleWithCreator[];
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