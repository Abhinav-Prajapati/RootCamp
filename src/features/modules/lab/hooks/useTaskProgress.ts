import { useState, useEffect, useMemo } from 'react';
import { useUserProgress, useSaveUserProgress } from '../../api';

export function useTaskProgress(userId: string | undefined) {
  const { data: progressData, isLoading: progressLoading } = useUserProgress({ userId });

  const [permanentlyPassed, setPermanentlyPassed] = useState<Set<string>>(new Set());
  const [optimisticProgress, setOptimisticProgress] = useState<Record<string, 'pending' | 'passed' | 'failed'>>({});

  const saveProgress = useSaveUserProgress({
    mutationConfig: {
      onSuccess: (_, variables) => {
        if (variables.status === 'passed') {
          setPermanentlyPassed(prev => new Set(prev).add(variables.taskId));
        }
      }
    }
  });

  useEffect(() => {
    if (progressData) {
      const passedSet = new Set<string>();
      Object.entries(progressData).forEach(([taskId, status]) => {
        if (status === 'passed') passedSet.add(taskId);
      });
      setPermanentlyPassed(passedSet);
    }
  }, [progressData]);

  const combinedProgress = useMemo(() => {
    return { ...progressData, ...optimisticProgress };
  }, [progressData, optimisticProgress]);

  const saveTaskStatus = (taskId: string, status: 'pending' | 'passed' | 'failed') => {
    if (userId && status !== 'pending' && !permanentlyPassed.has(taskId)) {
      saveProgress.mutate({ userId, taskId, status });
    }
  };

  return {
    progressMap: combinedProgress,
    optimisticProgress,
    permanentlyPassed,
    setOptimisticProgress,
    saveTaskStatus,
    progressLoading,
  };
}
