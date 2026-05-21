import { Navigate } from 'react-router-dom';
import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel, type TerminalPanelHandle } from './terminal-panel';
import { ContentArea } from './content-area';
import { Play, ChevronRight, Loader2, RotateCcw, ThumbsUp, Bookmark, SquareCheck } from 'lucide-react';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { useTaskLifecycle } from '../hooks/useTaskLifecycle';
import { useEmulatorManager } from '../hooks/useEmulatorManager';
import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore } from '../store/lab-ui-store';
import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { AccordionRoot, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { createToaster, Toaster, ToastRoot, ToastTitle, ToastDescription, ToastCloseTrigger } from '@/components/ui/tost';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const manager = useEmulatorManager();
  const { moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);

  const activeTopicIndex = useLabUIStore(s => s.activeTopicIndex);
  const setActiveTopicIndex = useLabUIStore(s => s.setActiveTopicIndex);
  const isRunning = useLabUIStore(s => s.isRunning);

  const terminalPanelRef = useRef<TerminalPanelHandle>(null);

  const activeTopic = moduleData?.topics[activeTopicIndex] ?? null;

  const activeTask = useMemo(() => {
    if (!activeTopic?.tasks?.length) return undefined;
    return activeTopic.tasks.find(t => t.status !== 'passed') || activeTopic.tasks[activeTopic.tasks.length - 1];
  }, [activeTopic]);

  const { runTest, runSetup, runCleanup } = useTaskLifecycle(manager, activeTask, updateTaskStatus);

  const tasks = activeTopic?.tasks || [];
  const hasTasks = tasks.length > 0;
  const showTerminal = hasTasks || (activeTopic?.add_terminal_by_default ?? false);
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;

  const [openTasks, setOpenTasks] = useState<string[]>([]);

  // XP Notification Toast
  const toaster = useMemo(() => createToaster({
    overlap: true,
    placement: "bottom-end",
    offsets: "1.6rem",
    max: 3,
  }), []);

  useEffect(() => {
    const handleTaskCompleted = (event: Event) => {
      const customEvent = event as CustomEvent<{ taskId: string; xp: number }>;
      const { xp } = customEvent.detail;
      toaster.create({
        title: (
          <>
            <SquareCheck className="flex-none size-4 me-2.5" />{" "}
            Success! Task has been completed!
          </>
        ),
        description: `You earned ${xp} XP!`,
        duration: 3000,
      });
    };

    window.addEventListener('taskCompleted', handleTaskCompleted);
    return () => window.removeEventListener('taskCompleted', handleTaskCompleted);
  }, [toaster]);

  useEffect(() => {
    // Don't auto-open tasks; only open when user clicks
    setOpenTasks([]);
  }, [activeTask?.id]);

  // Terminal control handlers for the bottom bar
  const handleTerminalConnect = useCallback(() => {
    if (isRunning) {
      terminalPanelRef.current?.stop();
    } else {
      terminalPanelRef.current?.start();
    }
  }, [isRunning]);

  const handleTerminalClear = useCallback(() => {
    // Clear is handled by stopping and restarting
    terminalPanelRef.current?.stop();
  }, []);

  const handleTerminalReset = useCallback(() => {
    terminalPanelRef.current?.stop();
    setTimeout(() => terminalPanelRef.current?.start(), 100);
  }, []);

  const handleNavigateTopic = useCallback((index: number) => {
    setActiveTopicIndex(index);
  }, [setActiveTopicIndex]);

  if (error) return <Navigate to="/modules" replace />;

  if (loading || !moduleData || !activeTopic) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-sm bg-[#020611] text-cyan-500 font-exo">
        <Loader2 className="w-8 h-8 animate-spin mb-4 opacity-80" />
        <p className="opacity-80 tracking-widest uppercase font-orbitron">Initializing RootCamp...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden select-none bg-[#020611] p-4 gap-4 text-cyan-50 font-exo">
      <Toaster toaster={toaster}>
        {(toast) => (
          <ToastRoot key={toast.id}>
            <ToastTitle>{toast.title}</ToastTitle>
            <ToastDescription>{toast.description}</ToastDescription>
            <ToastCloseTrigger />
          </ToastRoot>
        )}
      </Toaster>

      {/* Sidebar */}
      <div className="w-56 shrink-0 flex flex-col gap-4 h-full">
        <ModuleSidebar
          topics={moduleData.topics}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
        />
      </div>

      {/* Main Content Area with embedded terminal + bottom nav */}
      <ContentArea
        hasTasks={showTerminal}
        activeTopicIndex={activeTopicIndex}
        totalTopics={moduleData.topics.length}
        onNavigateTopic={handleNavigateTopic}
        onTerminalConnect={handleTerminalConnect}
        onTerminalClear={handleTerminalClear}
        onTerminalReset={handleTerminalReset}
        terminalSlot={
          showTerminal ? (
            <TerminalPanel
              ref={terminalPanelRef}
              manager={manager}
            />
          ) : undefined
        }
      >
        {/* Topic header label */}
        <div className="mb-1">
          <p className=" text-cyan-500/50 font-orbitron tracking-widest uppercase">
            Topic {activeTopicIndex + 1}
          </p>
        </div>

        {/* Lesson content */}
        <div className="text-[14px] leading-relaxed mb-6 text-cyan-100/70 prose prose-invert prose-sm prose-p:text-cyan-100/70 prose-code:text-cyan-300 prose-code:bg-cyan-950/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-strong:text-cyan-100 prose-ul:text-cyan-100/70 prose-li:marker:text-cyan-600">
          <MarkdownRenderer content={activeTopic.content ?? ''} />
        </div>

        {/* Action buttons (like / bookmark) */}
        <div className="flex items-center gap-2 mb-6">
          <button className="p-2 rounded-lg text-cyan-400/30 hover:text-cyan-400/60 hover:bg-cyan-900/15 transition-all cursor-pointer">
            <ThumbsUp className="w-3.5 h-3.5" />
          </button>
          <button className="p-2 rounded-lg text-cyan-400/30 hover:text-cyan-400/60 hover:bg-cyan-900/15 transition-all cursor-pointer">
            <Bookmark className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tasks Accordion */}
        <AccordionRoot
          className="w-full mt-2"
          value={openTasks}
          onValueChange={(details) => {
            const newTaskId = details.value.length > 0 ? details.value[0] : null;
            const previousTaskId = openTasks.length > 0 ? openTasks[0] : null;

            // If switching from one task to another (not just closing)
            if (previousTaskId && newTaskId && previousTaskId !== newTaskId) {
              // First, run cleanup for the previous task
              const previousTask = tasks.find(t => t.id === previousTaskId);
              if (previousTask && previousTask.cleanup_script) {
                runCleanup(previousTask);
              }
              // Then, run setup for the new task
              const newTask = tasks.find(t => t.id === newTaskId);
              if (newTask && newTask.status !== 'passed') {
                runSetup(newTask);
              }
            } else if (newTaskId && !previousTaskId) {
              // Opening a task from closed state
              const newTask = tasks.find(t => t.id === newTaskId);
              if (newTask && newTask.status !== 'passed') {
                runSetup(newTask);
              }
            } else if (!newTaskId && previousTaskId) {
              // Closing a task without opening another
              const closedTask = tasks.find(t => t.id === previousTaskId);
              if (closedTask && closedTask.cleanup_script) {
                runCleanup(closedTask);
              }
            }

            setOpenTasks(details.value);
          }}
        >
          {tasks.map(task => {
            const isTaskPassed = task.status === 'passed';
            const isTaskFailed = task.status === 'failed';

            return (
              <AccordionItem
                key={task.id}
                value={task.id}
                className={
                  isTaskPassed ? '[--color-frame-1-stroke:rgba(52,211,153,0.4)] [--color-frame-1-fill:rgba(52,211,153,0.05)] [--color-frame-2-stroke:rgba(52,211,153,0.8)] [--color-frame-2-fill:rgba(52,211,153,0.15)] [--color-primary:theme(colors.emerald.400)]'
                    : isTaskFailed ? '[--color-frame-1-stroke:rgba(248,113,113,0.4)] [--color-frame-1-fill:rgba(248,113,113,0.05)] [--color-frame-2-stroke:rgba(248,113,113,0.8)] [--color-frame-2-fill:rgba(248,113,113,0.15)] [--color-primary:theme(colors.red.400)]'
                      : '[--color-frame-1-stroke:rgba(6,182,212,0.3)] [--color-frame-1-fill:rgba(6,182,212,0.05)] [--color-frame-2-stroke:rgba(6,182,212,0.6)] [--color-frame-2-fill:rgba(6,182,212,0.15)] [--color-primary:theme(colors.cyan.400)]'
                }
              >
                <AccordionTrigger className={`font-orbitron tracking-wide ${isTaskPassed ? 'text-emerald-400' : 'text-cyan-50'}`}>
                  {isTaskPassed ? `${task.title || 'Mission'} — Completed` : `Task - ${task.title || 'Mission Objective'}`}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="text-[13px] leading-relaxed mb-5 text-cyan-100/70">
                    <MarkdownRenderer content={task.description ?? ''} />
                  </div>

                  <div className="flex items-center justify-between w-full">
                    {isTaskPassed ? (
                      <>
                        <Button
                          variant="secondary"
                          shape="flat"
                          onClick={() => {
                            updateTaskStatus(task.id, 'pending');
                            runSetup(task);
                          }}
                          className="!px-4 !py-1.5 text-[13px] !mb-0 font-medium text-emerald-400 hover:text-emerald-300"
                        >
                          <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Redo
                        </Button>
                        {allTasksPassed && hasNextTopic && task.id === tasks[tasks.length - 1].id && (
                          <Button
                            variant="success"
                            onClick={() => setActiveTopicIndex(i => i + 1)}
                            className="!px-4 !py-1.5 text-[13px] !mb-0 font-medium"
                          >
                            Next Topic <ChevronRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        )}
                      </>
                    ) : (
                      <Button
                        variant="default"
                        onClick={() => runTest(task)}
                        className="!px-4 !py-1.5 text-[13px] !mb-0 font-medium"
                      >
                        <Play className="w-3.5 h-3.5 mr-1.5" /> Check Solution
                      </Button>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </AccordionRoot>
        <div className="h-8" />
      </ContentArea>
    </div>
  );
};