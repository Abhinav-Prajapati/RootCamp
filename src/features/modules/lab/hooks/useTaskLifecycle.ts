import { useCallback, useRef, useState } from 'react';

import type { UITask } from './useLabModuleData';

interface UseTaskLifecycleProps {
  tasks: UITask[];
  activeTopicIndex: number;
  runSetup: (task: UITask) => void;
  runCleanup: (task: UITask) => void;
}

export function useTaskLifecycle({
  tasks,
  activeTopicIndex,
  runSetup,
  runCleanup,
}: UseTaskLifecycleProps) {
  const [openTasks, setOpenTasks] = useState<string[]>([]);
  const prevTopicIndex = useRef(activeTopicIndex);

  if (activeTopicIndex !== prevTopicIndex.current) {
    prevTopicIndex.current = activeTopicIndex;
    setOpenTasks([]);
  }

  const handleTaskAccordionChange = useCallback(
    (value: string[]) => {
      const newOpenTasks = value;
      const newTaskId = newOpenTasks.length > 0 ? newOpenTasks[newOpenTasks.length - 1] : null;
      const previousTaskId = openTasks.length > 0 ? openTasks[openTasks.length - 1] : null;

      if (previousTaskId && newTaskId && previousTaskId !== newTaskId) {
        const previousTask = tasks.find((t) => t.id === previousTaskId);
        if (previousTask && previousTask.cleanup_script) runCleanup(previousTask);
        const newTask = tasks.find((t) => t.id === newTaskId);
        if (newTask && newTask.status !== 'passed') runSetup(newTask);
      } else if (newTaskId && !previousTaskId) {
        const newTask = tasks.find((t) => t.id === newTaskId);
        if (newTask && newTask.status !== 'passed') runSetup(newTask);
      } else if (!newTaskId && previousTaskId) {
        const closedTask = tasks.find((t) => t.id === previousTaskId);
        if (closedTask && closedTask.cleanup_script) runCleanup(closedTask);
      }

      setOpenTasks(newOpenTasks);
    },
    [openTasks, tasks, runSetup, runCleanup]
  );

  return {
    openTasks,
    setOpenTasks,
    handleTaskAccordionChange,
  };
}
