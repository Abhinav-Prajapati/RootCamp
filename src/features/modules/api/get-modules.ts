import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

import type { ModuleData } from '../types';

// 1. Fetcher function
export const getModules = async (): Promise<ModuleData[]> => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(*, tasks(*))')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((mod: any) => ({
    ...mod,
    topics: (mod.topics || []).sort((a: any, b: any) => a.order_index - b.order_index)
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