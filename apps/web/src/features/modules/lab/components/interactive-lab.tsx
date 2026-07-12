/**
 * Main lab page component. Orchestrates the module sidebar, content/markdown,
 * task accordion with setup/cleanup lifecycle, terminal, and grading.
 */
import { Activity, ListTree, Loader2, Terminal as TerminalIcon } from 'lucide-react';
import { parseAsInteger, useQueryState } from 'nuqs';
import { useCallback, useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';

import { MarkdownRenderer } from '@/features/builder';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Terminal } from '@/components/ui/animated-terminal';
import { useEmulatorStore } from '@/features/emulator/store';
import { useAnalytics } from '@/hooks/use-analytics';


import { handleGraderResult } from '@/features/grader/handle-grader-result';
import { useGrader } from '@/features/grader/use-grader';
import { useTaskRunner } from '@/features/grader/use-task-runner';
import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore } from '../store/lab-ui-store';
import { ContentArea } from './content-area';
import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';
import { useTaskLifecycle } from '../hooks/useTaskLifecycle';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const { moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);
  const activeTopicIndex = useLabUIStore(s => s.activeTopicIndex);
  const setActiveTopicIndex = useLabUIStore(s => s.setActiveTopicIndex);
  const { track } = useAnalytics();
  // Track whether we've fired module_started yet (once per mount).
  const moduleStartedRef = useRef(false);

  useEffect(() => {
    if (moduleData?.title) {
      document.title = `${moduleData.title} | RootCamp`;
    } else {
      document.title = "RootCamp";
    }
    return () => { document.title = "RootCamp"; };
  }, [moduleData?.title]);

  const [topicQuery, setTopicQuery] = useQueryState(
    'topic',
    parseAsInteger.withDefault(1).withOptions({ history: 'replace', clearOnDefault: false })
  );

  useEffect(() => {
    const newIndex = Math.max(0, topicQuery - 1);
    if (newIndex !== useLabUIStore.getState().activeTopicIndex) {
      setActiveTopicIndex(newIndex);
    }
  }, [topicQuery, setActiveTopicIndex]);

  const handleNavigateTopic = useCallback((index: number | ((prev: number) => number)) => {
    const newIndex = typeof index === 'function' ? index(useLabUIStore.getState().activeTopicIndex) : index;
    if (newIndex + 1 !== topicQuery) {
      setTopicQuery(newIndex + 1);
    }
    if (newIndex !== useLabUIStore.getState().activeTopicIndex) {
      setActiveTopicIndex(newIndex);
    }
  }, [setTopicQuery, setActiveTopicIndex, topicQuery]);

  const { isRunning, isStarting, start: startEmulator, stop: stopEmulator, downloadProgress, stats: termStats } = useEmulatorStore();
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
  const showTerminal = hasTasks || (activeTopic?.addTerminalByDefault ?? false);
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;

  const { openTasks, handleTaskAccordionChange } = useTaskLifecycle({
    tasks,
    activeTopicIndex,
    runSetup,
    runCleanup,
  });

  useEffect(() => {
    const handleTaskCompleted = (event: Event) => {
      const customEvent = event as CustomEvent<{ taskId: string; xp: number }>;
      toast.success("Success! Task has been completed!", {
        description: `You earned ${customEvent.detail.xp} XP!`,
        duration: 3000,
      });
      // Track task completion with full context.
      const allTasks = moduleData?.topics.flatMap(t => t.tasks) ?? [];
      const completedTask = allTasks.find(t => t.id === customEvent.detail.taskId);
      track('task_completed', {
        task_id: customEvent.detail.taskId,
        task_title: completedTask?.title,
        module_slug: slug,
        module_title: moduleData?.title,
        xp_earned: customEvent.detail.xp,
      });
    };
    window.addEventListener('taskCompleted', handleTaskCompleted);
    return () => window.removeEventListener('taskCompleted', handleTaskCompleted);
  }, [moduleData, slug, track]);

  // Fire module_started once when module data is first available.
  useEffect(() => {
    if (moduleData && !moduleStartedRef.current) {
      moduleStartedRef.current = true;
      track('module_started', {
        module_slug: slug,
        module_title: moduleData.title,
        topic_count: moduleData.topics.length,
      });
    }
  }, [moduleData, slug, track]);

  // Fire topic_viewed whenever the user navigates to a different topic.
  useEffect(() => {
    if (!moduleData) return;
    const topic = moduleData.topics[activeTopicIndex];
    if (!topic) return;
    track('topic_viewed', {
      module_slug: slug,
      module_title: moduleData.title,
      topic_title: topic.title,
      topic_index: activeTopicIndex,
    });
  }, [activeTopicIndex, moduleData, slug, track]);

  const handleTerminalToggle = useCallback(() => {
    isRunning ? stopEmulator() : startEmulator();
  }, [isRunning, startEmulator, stopEmulator]);

  if (error) return <Navigate to="/modules" replace />;
  if (loading || !moduleData || !activeTopic) {
    return <div className="flex flex-col items-center justify-center h-screen"><Loader2 className="animate-spin mb-4" /><p>Initializing RootCamp...</p></div>;
  }

  return (
    <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">

      <div className="flex flex-1 h-full w-full p-2 lg:p-3 gap-2 lg:gap-2.5 overflow-hidden">
        <div className="hidden lg:flex flex-col gap-2 lg:gap-2.5 w-60 xl:w-64 shrink-0 h-full">
          <ModuleSidebar
            topics={moduleData.topics}
            activeTopicIndex={activeTopicIndex}
            onSelectTopic={handleNavigateTopic}
            moduleTitle={moduleData.title}
          />
        </div>

        <ContentArea
          activeTopicIndex={activeTopicIndex}
          totalTopics={moduleData.topics.length}
          onNavigateTopic={handleNavigateTopic}
          headerActions={
            <>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs font-mono">
                    <ListTree className="size-3.5" />
                    Topics
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0 bg-background border-r border-border">
                  <ModuleSidebar
                    topics={moduleData.topics}
                    activeTopicIndex={activeTopicIndex}
                    onSelectTopic={handleNavigateTopic}
                    moduleTitle={moduleData.title}
                  />
                </SheetContent>
              </Sheet>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs font-mono hover:border-teal-500/40">
                    <TerminalIcon className="size-3.5 text-teal-400" />
                    <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                    Terminal
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[75vh] p-0 bg-background border-t border-border">
                  <Terminal
                    className="w-full h-full bg-background border-0 rounded-none overflow-hidden flex-col"
                    sequence={false}
                    asPre={false}
                    startOnView={false}
                    title={<span className="text-xs font-mono text-muted-foreground tracking-wider">terminal — ttyS0</span>}
                    isActive={isRunning}
                    action={
                      <div className="flex items-center gap-2.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleTerminalToggle}
                          className={`h-6 px-2.5 text-xs font-mono bg-transparent transition-colors shadow-none ${
                            isRunning
                              ? 'border border-white/15 hover:bg-white/[0.06] text-muted-foreground hover:text-foreground'
                              : 'border border-emerald-500/50 text-emerald-400 hover:border-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/[0.08]'
                          }`}
                        >
                          {isStarting ? (
                            <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />starting...</>
                          ) : isRunning ? (
                            'Disconnect'
                          ) : (
                            'Connect'
                          )}
                        </Button>
                      </div>
                    }
                  >
                    <div className="flex-1 relative overflow-hidden p-2 min-h-0 bg-black">
                      <TerminalPanel />
                    </div>
                  </Terminal>
                </SheetContent>
              </Sheet>
            </>
          }
        >
          <div className="pb-12 pt-0">
            {activeTopic.content && <MarkdownRenderer content={activeTopic.content} />}

            <Accordion
              type="multiple"
              className="w-full mt-2"
              value={openTasks}
              onValueChange={handleTaskAccordionChange}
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
                  setActiveTopicIndex={handleNavigateTopic}
                />
              ))}
            </Accordion>
          </div>
        </ContentArea>

        {showTerminal && (
          <Terminal
            className="hidden lg:flex w-[32%] xl:w-[35%] bg-white/[0.03] backdrop-blur-2xl rounded-xl overflow-hidden shadow-2xl flex-col border border-white/10"
            sequence={false}
            asPre={false}
            startOnView={false}
            title={<span className="text-xs font-mono text-muted-foreground tracking-wider">terminal — ttyS0</span>}
            isActive={isRunning}
            action={
              <div className="flex items-center gap-2.5">
                {isRunning && termStats?.speed && import.meta.env.DEV && (
                  <div className="text-xs font-mono tabular-nums text-teal-300 flex items-center gap-1.5 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                    <Activity className="w-3 h-3 text-teal-400" />
                    {termStats.speed} mIPS
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTerminalToggle}
                  className={`h-6 px-2.5 text-xs font-mono bg-transparent transition-colors shadow-none ${
                    isRunning
                      ? 'border border-white/15 hover:bg-white/[0.06] text-muted-foreground hover:text-foreground'
                      : 'border border-emerald-500/50 text-emerald-400 hover:border-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/[0.08]'
                  }`}
                >
                  {isStarting ? (
                    <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />starting...</>
                  ) : isRunning ? (
                    'Disconnect'
                  ) : (
                    'Connect'
                  )}
                </Button>
              </div>
            }
          >
            {downloadProgress && downloadProgress.phase !== 'done' && (
              <div className="shrink-0 px-4 py-2 bg-muted/20 border-b border-border/30">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono tabular-nums text-muted-foreground tracking-wide">
                    {downloadProgress?.phase === 'decompressing' ? 'Decompressing state…' : `Downloading state… ${downloadProgress?.percent ?? 0}%`}
                  </span>
                  {downloadProgress?.phase === 'decompressing' && (
                    <Loader2 className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                  )}
                </div>
                <div className="w-full h-1.5 bg-muted/50 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-200 ease-out"
                    style={{ width: downloadProgress?.phase === 'decompressing' ? '100%' : `${downloadProgress?.percent ?? 0}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 relative overflow-hidden p-2 min-h-0 bg-black"><TerminalPanel /></div>
          </Terminal>
        )}
      </div>
    </div>
  );
};

import { LabTaskItem } from './lab-task-item';