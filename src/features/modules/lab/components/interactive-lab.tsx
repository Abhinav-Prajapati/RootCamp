import { Navigate } from 'react-router-dom';
import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';
import { Play, ChevronRight, Loader2, RotateCcw, ThumbsUp, Bookmark, SquareCheck } from 'lucide-react';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { useTaskLifecycle } from '../hooks/useTaskLifecycle';
import { useEmulatorManager } from '../hooks/useEmulatorManager';
import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore, useLabDerivedTheme } from '../store/lab-ui-store';
import { useTheme } from '@/store/theme-store';
import { useMemo, useState, useEffect } from 'react';
import { SidebarFrame, ContentFrame } from './lab-frame';
import { Button } from '@/components/ui/button';
import { AccordionRoot, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { createToaster, Toaster, ToastRoot, ToastTitle, ToastDescription, ToastCloseTrigger } from '@/components/ui/tost';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const manager = useEmulatorManager();
  const { moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);
  const { theme: globalTheme } = useTheme();
  const { colors } = useLabDerivedTheme(globalTheme);

  const activeTopicIndex = useLabUIStore(s => s.activeTopicIndex);
  const setActiveTopicIndex = useLabUIStore(s => s.setActiveTopicIndex);

  const activeTopic = moduleData?.topics[activeTopicIndex] ?? null;

  const activeTask = useMemo(() => {
    if (!activeTopic?.tasks?.length) return undefined;
    return activeTopic.tasks.find(t => t.status !== 'passed') || activeTopic.tasks[activeTopic.tasks.length - 1];
  }, [activeTopic]);

  const { runTest, runSetup } = useTaskLifecycle(manager, activeTask, updateTaskStatus);

  const goToNextTopic = () => setActiveTopicIndex(i => i + 1);

  const tasks = activeTopic?.tasks || [];
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;

  const [openTasks, setOpenTasks] = useState<string[]>([activeTask?.id || '']);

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
    if (activeTask?.id) {
      setOpenTasks([activeTask.id]);
    } else {
      setOpenTasks([]);
    }
  }, [activeTask?.id]);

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

      {/* Sidebar Pane */}
      <SidebarFrame className="w-56 shrink-0">
        <ModuleSidebar
          topics={moduleData.topics}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
        />
      </SidebarFrame>

      {/* Content Pane */}
      <ContentFrame className="flex-1 min-w-0">
        <div className="flex-1 flex flex-col h-full overflow-hidden px-8 pt-8 pb-8">

          <div className="flex-1 overflow-y-auto lab-scrollbar pr-3">
            {/* Topic header label */}
            <div className="mb-1">
              {/* NOTE: Kept Orbitron for this small techy accent label */}
              <p className="text-[10px] text-cyan-500 font-orbitron tracking-widest uppercase">
                Topic {activeTopicIndex + 1}
              </p>
            </div>

            {/* Lesson content */}
            <div className="text-[15px] leading-relaxed mb-6 text-cyan-100/80 prose prose-invert prose-sm prose-p:text-cyan-100/80 prose-code:text-cyan-300 prose-code:bg-cyan-950/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-strong:text-cyan-100 prose-ul:text-cyan-100/80 prose-li:marker:text-cyan-600">
              <MarkdownRenderer content={activeTopic.content ?? ''} />
            </div>

            {/* Action buttons (like / bookmark) */}
            <div className="flex items-center gap-2 mb-6">
              <Button variant="secondary" shape="flat" className="!px-2.5 !py-1.5 !mb-0">
                <ThumbsUp className="w-3.5 h-3.5" />
              </Button>
              <Button variant="secondary" shape="flat" className="!px-2.5 !py-1.5 !mb-0">
                <Bookmark className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Tasks Accordion */}
            <AccordionRoot
              className="w-full mt-4"
              value={openTasks}
              onValueChange={(details) => setOpenTasks(details.value)}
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
                      {isTaskPassed ? 'Mission Objective Achieved' : 'Mission Objective'}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="text-[14px] leading-relaxed mb-5 text-cyan-100/80">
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
                                onClick={goToNextTopic}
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
          </div>
        </div>
      </ContentFrame>

      <TerminalPanel
        manager={manager}
        theme={globalTheme}
        colors={{ termBg: colors.termBg, contentBg: colors.contentBg, border: colors.border, text: colors.text, textMuted: colors.textMuted, accent: colors.accent }}
      />
    </div>
  );
};