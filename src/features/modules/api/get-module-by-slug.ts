import { queryOptions, useQuery } from '@tanstack/react-query';

import type { QueryConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

export const getModuleBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(*, tasks(*))')
    .eq('slug', slug)
    .eq('is_published', true)
    .order('order_index', { referencedTable: 'topics', ascending: true })
    .order('order_index', { referencedTable: 'topics.tasks', ascending: true })
    .single();

  if (error || !data) throw new Error('Module not found');

  return { modData: data, topicsData: data.topics ?? [] };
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