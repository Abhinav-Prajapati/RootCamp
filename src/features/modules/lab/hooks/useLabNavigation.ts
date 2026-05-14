/**
 * @file useLabNavigation.ts
 * @description Manages topic/task navigation state and derived values
 * for the interactive lab (active topic, active task, computed flags).
 */

import { useState, useMemo } from 'react';
import type { UIModuleData, UITask } from './useLabModuleData';
import { useTaskLifecycle } from './useTaskLifecycle';
import type { LinuxEmulatorManager } from '@/lib/emulator-manager';

interface UseLabNavigationOptions {
  moduleData: UIModuleData | null;
  manager: LinuxEmulatorManager | null;
  updateTaskStatus: (taskId: string, status: 'pending' | 'passed' | 'failed') => void;
}

export function useLabNavigation({ moduleData, manager, updateTaskStatus }: UseLabNavigationOptions) {
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);

  const activeTopic = moduleData?.topics[activeTopicIndex] ?? null;

  const activeTask = useMemo<UITask | undefined>(() => {
    if (!activeTopic?.tasks?.length) return undefined;
    return activeTopic.tasks.find(t => t.status !== 'passed') || activeTopic.tasks[activeTopic.tasks.length - 1];
  }, [activeTopic]);

  const { runTest, runSetup } = useTaskLifecycle(manager, activeTask, updateTaskStatus);

  const handleReattempt = () => {
    if (!activeTask) return;
    updateTaskStatus(activeTask.id, 'pending');
    runSetup(activeTask);
  };

  const goToNextTopic = () => setActiveTopicIndex(i => i + 1);

  // Computed view flags
  const tasks = activeTopic?.tasks || [];
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const isPassed = activeTask?.status === 'passed';
  const isFailed = activeTask?.status === 'failed';
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;
  const activeTaskIndex = tasks.findIndex(t => t.id === activeTask?.id);

  return {
    activeTopicIndex,
    setActiveTopicIndex,
    activeTopic,
    activeTask,
    runTest,
    handleReattempt,
    goToNextTopic,
    tasks,
    passedCount,
    allTasksPassed,
    isPassed,
    isFailed,
    hasNextTopic,
    activeTaskIndex,
  };
}
