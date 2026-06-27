/**
 * @file useLabModuleData.ts
 * @description Composes sub-hooks to provide module data, user progress, and topic progress.
 * XP and module completion are handled atomically by the backend.
 */

import { useAuth } from '@/providers/auth';
import { toast } from 'sonner';
import { useCompleteTopic, useTopicProgress } from '../../api';
import { getTopicProgressQueryOptions } from '../../api/get-topic-progress';
import type { ModuleData, Task, Topic } from '../../types';
import { useModuleContent } from './useModuleContent';
import { useTaskProgress } from './useTaskProgress';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useEffect } from 'react';
export type UITask = Task & { status: 'pending' | 'passed' | 'failed' };
export type UITopic = Omit<Topic, 'tasks'> & { tasks: UITask[], status: 'pending' | 'completed' };
export type UIModuleData = Omit<ModuleData, 'topics'> & { topics: UITopic[] };

export function useLabModuleData(slug: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: topicProgressData, isLoading: topicProgressLoading } = useTopicProgress({ userId: user?.id });

  const {
    progressMap,
    setOptimisticProgress,
    saveTaskStatus,
    progressLoading,
  } = useTaskProgress(user?.id);

  const {
    moduleData,
    moduleLoading,
    moduleError,
  } = useModuleContent(slug, progressMap);

  const { mutate: completeTopic } = useCompleteTopic();

  // Augment topics with status
  if (moduleData) {
    moduleData.topics = moduleData.topics.map(topic => ({
      ...topic,
      status: topicProgressData?.[topic.id] === 'completed' ? 'completed' : 'pending',
    }));
  }

  // Track which topics we've already triggered completion for in this session
  const completedTopicsRef = useRef<Set<string>>(new Set());

  const updateTaskStatus = useCallback((taskId: string, status: 'pending' | 'passed' | 'failed') => {
    setOptimisticProgress(prev => ({ ...prev, [taskId]: status }));
    saveTaskStatus(taskId, status);

    // Show toast on task completion — the backend returns awardedXp
    if (status === 'passed') {
      if (!user) {
        toast.info("Progress not saved", {
          description: "Please login to save your progress and earn XP.",
          duration: 4000,
        });
      } else {

        const currentTask = moduleData?.topics.flatMap(t => t.tasks).find(t => t.id === taskId);
        if (currentTask && currentTask.xp > 0) {
          const event = new CustomEvent('taskCompleted', { detail: { taskId, xp: currentTask.xp } });
          window.dispatchEvent(event);
        }
      }
    }
  }, [moduleData, setOptimisticProgress, saveTaskStatus, user]);

  // Auto-complete topics when all tasks pass
  useEffect(() => {
    if (!moduleData || !user?.id) return;

    for (const topic of moduleData.topics) {
      // Skip if already completed or already triggered
      if (topic.status === 'completed') continue;
      if (completedTopicsRef.current.has(topic.id)) continue;
      if (topic.tasks.length === 0) continue;

      const allPassed = topic.tasks.every(t => t.status === 'passed');
      if (allPassed) {
        completedTopicsRef.current.add(topic.id);
        completeTopic({ topicId: topic.id }, {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: getTopicProgressQueryOptions(user.id).queryKey,
            });
          }
        });
      }
    }
  }, [moduleData, user?.id, completeTopic, queryClient]);

  const loading = moduleLoading || progressLoading || topicProgressLoading;

  return {
    user,
    moduleData,
    loading,
    error: moduleError,
    updateTaskStatus,
  };
}
