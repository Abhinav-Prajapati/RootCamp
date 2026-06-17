import { useCallback,useState } from 'react';

import { supabase } from '@/lib/storage-client';

import type { CourseExportData, ModuleData } from '../../types';

export const useExportCourseData = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const exportData = useCallback(async () => {
    setIsExporting(true);
    setError(null);

    try {
      // Fetch all modules with nested topics and tasks, sorted appropriately
      const { data, error: supaError } = await supabase
        .from('modules')
        .select('*, topics(*, tasks(*))')
        .order('createdAt', { ascending: false });

      if (supaError) {
        throw new Error(supaError.message);
      }

      // Format and sort the deeply nested structure
      const modules: ModuleData[] = (data || []).map((mod: any) => ({
        ...mod,
        topics: (mod.topics || [])
          .sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
          .map((topic: any) => ({
            ...topic,
            tasks: (topic.tasks || []).sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
          }))
      }));

      const exportPayload: CourseExportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        modules,
      };

      // Trigger download
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rootcamp-course-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to export course data'));
    } finally {
      setIsExporting(false);
    }
  }, []);

  return {
    exportData,
    isExporting,
    error,
  };
};
