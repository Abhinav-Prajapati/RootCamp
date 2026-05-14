import { queryOptions, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { QueryConfig } from '@/lib/react-query';

export const getModuleBySlug = async (slug: string) => {
  const { data: modData, error: moduleError } = await supabase
    .from('modules')
    .select('*')
    .eq('slug', slug)
    .single();

  if (moduleError || !modData) throw new Error("Module not found");

  const { data: topicsData, error: topicsError } = await supabase
    .from('topics')
    .select('*, tasks(*)')
    .eq('module_id', modData.id)
    .order('order_index', { ascending: true });

  if (topicsError) throw topicsError;

  return { modData, topicsData };
};

export const getModuleBySlugQueryOptions = (slug: string) => {
  return queryOptions({
    queryKey: ['module', slug],
    queryFn: () => getModuleBySlug(slug),
    enabled: !!slug, // Automatically prevents the query from running if slug is undefined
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