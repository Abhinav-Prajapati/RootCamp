import { queryOptions, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { QueryConfig } from '@/lib/react-query';
import type { ModuleData } from '../types';

export const getPublishedModules = async (): Promise<ModuleData[]> => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(tasks(id))')
    .eq('is_published', true)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []) as unknown as ModuleData[];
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