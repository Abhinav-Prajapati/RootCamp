/**
 * Main lab page component. Orchestrates the module sidebar, content/markdown,
 * task accordion with setup/cleanup lifecycle, terminal, and grading.
 */
import { Navigate } from 'react-router-dom';
import { useMemo, useState, useEffect, useCallback } from 'react';
import { Play, ChevronRight, Loader2, RotateCcw, SquareCheck, Flag } from 'lucide-react';

import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';
import { ContentArea } from './content-area';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AccordionRoot, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { createToaster, Toaster, ToastRoot, ToastTitle, ToastDescription, ToastCloseTrigger } from '@/components/ui/tost';

import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore } from '../store/lab-ui-store';
import { useEmulator } from '@/providers/emulator-context';
import { useTaskRunner } from '../hooks/use-task-runner';
import { useGrader } from '../hooks/use-grader';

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
    updateTaskStatus(result.id, result.status);
  });

  const activeTopic = moduleData?.topics[activeTopicIndex] ?? null;
  const tasks = activeTopic?.tasks || [];
  const hasTasks = tasks.length > 0;
  const showTerminal = hasTasks || (activeTopic?.add_terminal_by_default ?? false);
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;

  const toaster = useMemo(() => createToaster({ overlap: true, placement: "bottom-end", max: 3 }), []);

  useEffect(() => {
    const handleTaskCompleted = (event: Event) => {
      const customEvent = event as CustomEvent<{ taskId: string; xp: number }>;
      toaster.create({
        title: <><SquareCheck className="mr-2 inline-block" /> Success! Task has been completed!</>,
        description: `You earned ${customEvent.detail.xp} XP!`,
        duration: 3000,
      });
    };
    window.addEventListener('taskCompleted', handleTaskCompleted);
    return () => window.removeEventListener('taskCompleted', handleTaskCompleted);
  }, [toaster]);

  useEffect(() => {
    setOpenTasks([]);
  }, [activeTopicIndex]);

  const handleTerminalToggle = useCallback(() => {
    isRunning ? stopEmulator() : startEmulator();
  }, [isRunning, startEmulator, stopEmulator]);

  if (error) return <Navigate to="/modules" replace />;
  if (loading || !moduleData || !activeTopic) {
    return <div className="flex flex-col items-center justify-center h-screen"><Loader2 className="animate-spin mb-4" /><p>Initializing RootCamp...</p></div>;
  }

  return (
    <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">
      <Toaster toaster={toaster}>
        {(toast) => (
          <ToastRoot key={toast.id}>
            <ToastTitle>{toast.title}</ToastTitle>
            <ToastDescription>{toast.description}</ToastDescription>
            <ToastCloseTrigger />
          </ToastRoot>
        )}
      </Toaster>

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

            <AccordionRoot
              className="w-full mt-2"
              value={openTasks}
              onValueChange={(details) => {
                const newTaskId = details.value.length > 0 ? details.value[0] : null;
                const previousTaskId = openTasks.length > 0 ? openTasks[0] : null;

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

                setOpenTasks(details.value);
              }}
            >
              {tasks.map(task => (
                <LabTaskItem
                  key={task.id}
                  task={task}
                  isPassed={task.status === 'passed'}
                  isFailed={task.status === 'failed'}
                  allTasksPassed={allTasksPassed}
                  hasNextTopic={hasNextTopic}
                  isLastTask={task.id === tasks[tasks.length - 1].id}
                  runSetup={runSetup}
                  runTest={runTest}
                  updateTaskStatus={updateTaskStatus}
                  setActiveTopicIndex={setActiveTopicIndex}
                  toaster={toaster}
                />
              ))}
            </AccordionRoot>
          </div>
        </ContentArea>
      </div>
    </div>
  );
};

interface LabTaskItemProps {
  task: any;
  isPassed: boolean;
  isFailed: boolean;
  allTasksPassed: boolean;
  hasNextTopic: boolean;
  isLastTask: boolean;
  runSetup: (task: any) => void;
  runTest: (task: any) => void;
  updateTaskStatus: (id: string, status: string) => void;
  setActiveTopicIndex: React.Dispatch<React.SetStateAction<number>>;
  toaster: any;
}

function LabTaskItem({
  task,
  isPassed,
  isFailed,
  allTasksPassed,
  hasNextTopic,
  isLastTask,
  runSetup,
  runTest,
  updateTaskStatus,
  setActiveTopicIndex,
  toaster
}: LabTaskItemProps) {
  const [flagInput, setFlagInput] = useState("");

  const handleFlagSubmit = () => {
    if (flagInput.trim() === task.ctf_flag) {
      updateTaskStatus(task.id, 'passed');
      // The parent will spawn a success toast via the event listener, but since we manually pass it, we might need to dispatch the event manually if the Grader isn't doing it.
      // Wait, updateTaskStatus just updates the local cache and DB. The event `taskCompleted` is emitted by `useGrader` when the emulator outputs success.
      // Since we bypass the emulator, we should manually emit the event here or just let the user see it turn green.
      window.dispatchEvent(new CustomEvent('taskCompleted', { detail: { taskId: task.id, xp: task.xp } }));
    } else {
      toaster.create({
        title: "Incorrect Flag",
        description: "The flag you entered is incorrect. Try again!",
        duration: 3000,
      });
    }
  };

  return (
    <AccordionItem
      value={task.id}
      className={
        isPassed ? '[--color-frame-1-stroke:rgba(52,211,153,0.4)] [--color-frame-1-fill:rgba(52,211,153,0.05)] [--color-frame-2-stroke:rgba(52,211,153,0.8)] [--color-frame-2-fill:rgba(52,211,153,0.15)] [--color-primary:theme(colors.emerald.400)]'
          : isFailed ? '[--color-frame-1-stroke:rgba(248,113,113,0.4)] [--color-frame-1-fill:rgba(248,113,113,0.05)] [--color-frame-2-stroke:rgba(248,113,113,0.8)] [--color-frame-2-fill:rgba(248,113,113,0.15)] [--color-primary:theme(colors.red.400)]'
            : '[--color-frame-1-stroke:rgba(6,182,212,0.3)] [--color-frame-1-fill:rgba(6,182,212,0.05)] [--color-frame-2-stroke:rgba(6,182,212,0.6)] [--color-frame-2-fill:rgba(6,182,212,0.15)] [--color-primary:theme(colors.cyan.400)]'
      }
    >
      <AccordionTrigger className={isPassed ? 'text-emerald-400' : 'text-cyan-50'}>
        {isPassed ? `${task.title} — Completed` : `${task.is_ctf ? '🚩 CTF - ' : 'Task - '}${task.title}`}
      </AccordionTrigger>
      <AccordionContent>
        <MarkdownRenderer content={task.description ?? ''} />
        
        <div className="mt-4">
          {task.is_ctf && !isPassed && (
            <div className="flex flex-col gap-2 mb-4">
              <label className="text-cyan-300 text-sm font-semibold">Submit Flag</label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. ROOT{...}"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  className="bg-background/40 border-cyan-500/30"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFlagSubmit();
                  }}
                />
                <Button onClick={handleFlagSubmit} variant="default" shape="flat">
                  <Flag className="w-4 h-4 mr-2" /> Submit
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {isPassed ? (
              <>
                <Button variant="secondary" shape="flat" onClick={() => { updateTaskStatus(task.id, 'pending'); runSetup(task); }}>
                  <RotateCcw className="mr-2" /> Redo
                </Button>
                {allTasksPassed && hasNextTopic && isLastTask && (
                  <Button variant="success" shape="flat" onClick={() => setActiveTopicIndex((i: number) => i + 1)}>
                    Next Topic <ChevronRight className="ml-2" />
                  </Button>
                )}
              </>
            ) : (
              !task.is_ctf && (
                <Button variant="default" shape="flat" onClick={() => runTest(task)}>
                  <Play className="mr-2" /> Check Solution
                </Button>
              )
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}