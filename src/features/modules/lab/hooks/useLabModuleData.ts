/**
 * @file useLabModuleData.ts
 * @description Composes sub-hooks to provide module data, user progress, and xp rewards
 */

import { useAuth } from '@/providers/auth';
import { useModuleContent } from './useModuleContent';
import { useTaskProgress } from './useTaskProgress';
import { useXpRewards } from './useXpRewards';
import { useTopicProgress } from '../../api';

import type { ModuleData, Task, Topic } from '../../types';
export type UITask = Task & { status: 'pending' | 'passed' | 'failed' };
export type UITopic = Omit<Topic, 'tasks'> & { tasks: UITask[], status: 'pending' | 'completed' };
export type UIModuleData = Omit<ModuleData, 'topics'> & { topics: UITopic[] };

export function useLabModuleData(slug: string) {
  const { user } = useAuth();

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

  const { handleTaskCompletion } = useXpRewards(user?.id, moduleData?.id);

  // Augment topics with status
  if (moduleData) {
    moduleData.topics = moduleData.topics.map(topic => ({
      ...topic,
      status: topicProgressData?.[topic.id] === 'completed' ? 'completed' : 'pending',
    })) as UITopic[];
  }

  const updateTaskStatus = (taskId: string, status: 'pending' | 'passed' | 'failed') => {
    setOptimisticProgress(prev => ({ ...prev, [taskId]: status }));

    const currentTask = moduleData?.topics.flatMap(t => t.tasks).find(t => t.id === taskId);
    if (currentTask && currentTask.status !== 'passed' && status === 'passed') {
      handleTaskCompletion(taskId, currentTask.xp);
    }

    saveTaskStatus(taskId, status);
  };

  const loading = moduleLoading || progressLoading || topicProgressLoading;

  return {
    user,
    moduleData,
    loading,
    error: moduleError,
    updateTaskStatus,
  };
}
