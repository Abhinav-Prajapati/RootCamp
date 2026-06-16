import { useMemo } from 'react';

import { useModuleBySlug } from '../../api';
import type { UIModuleData } from './useLabModuleData';

export function useModuleContent(slug: string, progress: Record<string, 'pending' | 'passed' | 'failed'>) {
  const { data: moduleRawData, isLoading: moduleLoading, error: moduleError } = useModuleBySlug({ slug });

  const moduleData = useMemo<UIModuleData | null>(() => {
    if (!moduleRawData) return null;
    const { modData, topicsData } = moduleRawData;
    return {
      ...modData,
      topics: (topicsData || []).map((topic: any) => ({
        ...topic,
        tasks: (topic.tasks || [])
          .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((task: any) => ({ ...task, status: progress[task.id] || 'pending' }))
      }))
    };
  }, [moduleRawData, progress]);

  return {
    moduleData,
    moduleLoading,
    moduleError: moduleError?.message || null,
  };
}
