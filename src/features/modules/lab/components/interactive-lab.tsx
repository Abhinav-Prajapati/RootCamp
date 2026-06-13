/**
 * Main lab page component. Orchestrates the module sidebar, content/markdown,
 * task accordion with setup/cleanup lifecycle, terminal, and grading.
 */
import { Navigate } from 'react-router-dom';
import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { Loader2, SquareCheck } from 'lucide-react';

import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';
import { ContentArea } from './content-area';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Accordion } from '@/components/ui/accordion';
import { toast } from 'sonner';

import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore } from '../store/lab-ui-store';
import { useEmulator } from '@/providers/emulator-context';
import { useTaskRunner } from '../hooks/use-task-runner';
import { useGrader } from '../hooks/use-grader';
import { handleGraderResult } from '../hooks/handle-grader-result';
import { useCompleteTopic } from '../../api/complete-topic';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const { moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);
  const activeTopicIndex = useLabUIStore(s => s.activeTopicIndex);
  const setActiveTopicIndex = useLabUIStore(s => s.setActiveTopicIndex);
  const [openTasks, setOpenTasks] = useState<string[]>([]);

  const { isRunning, start: startEmulator, stop: stopEmulator } = useEmulator();
  const { runSetup, runCleanup, runTest } = useTaskRunner();

  useGrader((result) => {
    handleGraderResult(result, {
      updateTaskStatus,
      runCleanup,
      getTasks: () => moduleData?.topics.flatMap(t => t.tasks) ?? [],
    });
  });

  const activeTopic = moduleData?.topics[activeTopicIndex] ?? null;
  const tasks = activeTopic?.tasks || [];
  const hasTasks = tasks.length > 0;
  const showTerminal = hasTasks || (activeTopic?.add_terminal_by_default ?? false);
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;

  const { mutate: completeTopic } = useCompleteTopic();

  useEffect(() => {
    const handleTaskCompleted = (event: Event) => {
      const customEvent = event as CustomEvent<{ taskId: string; xp: number }>;
      toast.success("Success! Task has been completed!", {
        description: `You earned ${customEvent.detail.xp} XP!`,
        duration: 3000,
      });
    };
    window.addEventListener('taskCompleted', handleTaskCompleted);
    return () => window.removeEventListener('taskCompleted', handleTaskCompleted);
  }, []);

  const prevTopicIndex = useRef(activeTopicIndex);

  if (activeTopicIndex !== prevTopicIndex.current) {
    prevTopicIndex.current = activeTopicIndex;
    setOpenTasks([]);
  }

  const topicIdToComplete = activeTopic?.id;
  useEffect(() => {
    if (topicIdToComplete) {
      // Will be sent when effect cleans up (user leaves topic).
      // The DB validates whether all tasks are passed before marking complete.
      return () => {
        completeTopic({ topicId: topicIdToComplete });
      };
    }
  }, [topicIdToComplete, completeTopic]);

  const handleTerminalToggle = useCallback(() => {
    isRunning ? stopEmulator() : startEmulator();
  }, [isRunning, startEmulator, stopEmulator]);

  if (error) return <Navigate to="/modules" replace />;
  if (loading || !moduleData || !activeTopic) {
    return <div className="flex flex-col items-center justify-center h-screen"><Loader2 className="animate-spin mb-4" /><p>Initializing RootCamp...</p></div>;
  }

  return (
    <div className="h-screen w-screen bg-transparent overflow-hidden flex flex-col">

      <div className="flex flex-1 h-full w-full p-2 lg:p-4 gap-2 lg:gap-4 overflow-hidden">
        <div className="hidden lg:flex flex-col gap-2 lg:gap-4 w-64 xl:w-72 shrink-0 h-full">
          <ModuleSidebar
            topics={moduleData.topics}
            activeTopicIndex={activeTopicIndex}
            onSelectTopic={setActiveTopicIndex}
          />
        </div>

        <ContentArea
          hasTasks={showTerminal}
          activeTopicIndex={activeTopicIndex}
          totalTopics={moduleData.topics.length}
          onNavigateTopic={setActiveTopicIndex}
          onTerminalConnect={handleTerminalToggle}
          terminalSlot={showTerminal ? <TerminalPanel /> : undefined}
        >
          <div className="flex-1 overflow-y-auto lab-scrollbar pr-2 pb-12">
            <div className="mb-6"><p className="text-cyan-400 font-bold tracking-widest uppercase">Topic {activeTopicIndex + 1}</p></div>
            <MarkdownRenderer content={activeTopic.content ?? ''} />

            <Accordion
              type="multiple"
              className="w-full mt-2"
              value={openTasks}
              onValueChange={(value) => {
                const newOpenTasks = value as string[];
                const newTaskId = newOpenTasks.length > 0 ? newOpenTasks[newOpenTasks.length - 1] : null;
                const previousTaskId = openTasks.length > 0 ? openTasks[openTasks.length - 1] : null;

                if (previousTaskId && newTaskId && previousTaskId !== newTaskId) {
                  const previousTask = tasks.find(t => t.id === previousTaskId);
                  if (previousTask && previousTask.cleanup_script) runCleanup(previousTask);
                  const newTask = tasks.find(t => t.id === newTaskId);
                  if (newTask && newTask.status !== 'passed') runSetup(newTask);
                } else if (newTaskId && !previousTaskId) {
                  const newTask = tasks.find(t => t.id === newTaskId);
                  if (newTask && newTask.status !== 'passed') runSetup(newTask);
                } else if (!newTaskId && previousTaskId) {
                  const closedTask = tasks.find(t => t.id === previousTaskId);
                  if (closedTask && closedTask.cleanup_script) runCleanup(closedTask);
                }

                setOpenTasks(newOpenTasks);
              }}
            >
              {tasks.map(task => (
                <LabTaskItem
                  key={task.id}
                  task={task}
                    taskContext={{
                      isPassed: task.status === 'passed',
                      isFailed: task.status === 'failed',
                      allTasksPassed: allTasksPassed,
                      hasNextTopic: hasNextTopic,
                      isLastTask: task.id === tasks[tasks.length - 1].id
                    }}
                  runSetup={runSetup}
                  runTest={runTest}
                  runCleanup={runCleanup}
                  updateTaskStatus={updateTaskStatus}
                  setActiveTopicIndex={setActiveTopicIndex}
                />
              ))}
            </Accordion>
          </div>
        </ContentArea>
      </div>
    </div>
  );
};

import { LabTaskItem } from './lab-task-item';