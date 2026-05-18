/**
 * @file useLabModuleData.ts
 * @description Fetches module + user progress data and transforms it into the UI-ready
 * shape with task statuses. Manages optimistic progress updates and persistence.
 */

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/auth';
import { useModuleBySlug, useUserProgress, useSaveUserProgress } from '../../api';
import { useIncrementUserXp, useCheckModuleCompletion } from '@/features/profile/api';
import type { ModuleData, Task, Topic } from '../../types';

// UI types enriched with task status
export type UITask = Task & { status: 'pending' | 'passed' | 'failed' };
export type UITopic = Omit<Topic, 'tasks'> & { tasks: UITask[] };
export type UIModuleData = Omit<ModuleData, 'topics'> & { topics: UITopic[] };

export function useLabModuleData(slug: string) {
  const { user } = useAuth();

  const { data: moduleRawData, isLoading: moduleLoading, error: moduleError } = useModuleBySlug({ slug });
  const { data: progressData, isLoading: progressLoading } = useUserProgress({ userId: user?.id });

  const [permanentlyPassed, setPermanentlyPassed] = useState<Set<string>>(new Set());
  const [optimisticProgress, setOptimisticProgress] = useState<Record<string, 'pending' | 'passed' | 'failed'>>({});

  const incrementXpMutation = useIncrementUserXp();
  const checkModuleCompletionMutation = useCheckModuleCompletion();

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

  const moduleData = useMemo<UIModuleData | null>(() => {
    if (!moduleRawData) return null;
    const { modData, topicsData } = moduleRawData;
    const progress = { ...progressData, ...optimisticProgress };
    return {
      ...modData,
      topics: (topicsData || []).map((topic: any) => ({
        ...topic,
        tasks: (topic.tasks || [])
          .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((task: any) => ({ ...task, status: progress[task.id] || 'pending' }))
      }))
    };
  }, [moduleRawData, progressData, optimisticProgress]);

  const updateTaskStatus = (taskId: string, status: 'pending' | 'passed' | 'failed') => {
    setOptimisticProgress(prev => ({ ...prev, [taskId]: status }));

    // Check if task needs celebration
    const currentTask = moduleData?.topics.flatMap(t => t.tasks).find(t => t.id === taskId);
    if (currentTask && currentTask.status !== 'passed' && status === 'passed') {
      // Increment user XP when task is passed (idempotent - only awards once)
      if (user && currentTask.xp && currentTask.xp > 0) {
        incrementXpMutation.mutate(
          { userId: user.id, taskId, xpAmount: currentTask.xp },
          {
            onSuccess: (wasAwarded) => {
              // Only show XP toast and check module completion if XP was actually awarded (not a duplicate)
              if (wasAwarded) {
                // Trigger XP notification - will be handled by the component
                const event = new CustomEvent('taskCompleted', { detail: { taskId, xp: currentTask.xp || 0 } });
                window.dispatchEvent(event);

                // Check module completion if XP was awarded
                if (moduleData?.id) {
                  checkModuleCompletionMutation.mutate({ userId: user.id, moduleId: moduleData.id });
                }
              }
            }
          }
        );
      }
    }

    if (user && status !== 'pending' && !permanentlyPassed.has(taskId)) {
      saveProgress.mutate({ userId: user.id, taskId, status });
    }
  };

  const loading = moduleLoading || progressLoading;
  const error = moduleError?.message || null;

  return {
    user,
    moduleData,
    loading,
    error,
    updateTaskStatus,
  };
}
