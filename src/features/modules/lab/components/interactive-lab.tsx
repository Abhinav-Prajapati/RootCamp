/**
 * Main lab page component. Orchestrates the module sidebar, content/markdown,
 * task accordion with setup/cleanup lifecycle, terminal, and grading.
 */
import { Activity, Loader2, Power } from 'lucide-react';
import { parseAsInteger,useQueryState } from 'nuqs';
import { useCallback, useEffect, useRef,useState } from 'react';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';

import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Renderer } from '@/features/builder';
import { blocksConfig } from '@/features/builder/blocks.config';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Terminal } from '@/components/ui/terminal';
import { useEmulator } from '@/providers/emulator-context';

import { useCompleteTopic } from '../../api/complete-topic';
import { handleGraderResult } from '../hooks/handle-grader-result';
import { useGrader } from '../hooks/use-grader';
import { useTaskRunner } from '../hooks/use-task-runner';
import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore } from '../store/lab-ui-store';
import { ContentArea } from './content-area';
import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const { moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);
  const activeTopicIndex = useLabUIStore(s => s.activeTopicIndex);
  const setActiveTopicIndex = useLabUIStore(s => s.setActiveTopicIndex);
  const [openTasks, setOpenTasks] = useState<string[]>([]);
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

  const { isRunning, isStarting, start: startEmulator, stop: stopEmulator, downloadProgress, stats: termStats } = useEmulator();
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
    <div className="h-screen w-screen bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(161,161,170,0.15),transparent),radial-gradient(ellipse_at_bottom_right,rgba(113,113,122,0.08),transparent)] bg-black overflow-hidden flex flex-col">

      <div className="flex flex-1 h-full w-full p-2 lg:p-4 gap-2 lg:gap-4 overflow-hidden">
        <div className="hidden lg:flex flex-col gap-2 lg:gap-4 w-64 xl:w-72 shrink-0 h-full">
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
        >
          <div className="flex-1 overflow-y-auto lab-scrollbar pr-2 pb-12">
            {(() => {
              let builderData = null;
              
              const sanitizeBuilderData = (data: any) => {
                if (!data) return data;
                if (Array.isArray(data.content)) {
                  data.content.forEach((item: any, i: number) => {
                    if (!item.props) item.props = {};
                    if (!item.props.id) item.props.id = `item-${Date.now()}-${i}`;
                  });
                }
                if (data.zones) {
                  Object.keys(data.zones).forEach(zoneKey => {
                    if (Array.isArray(data.zones[zoneKey])) {
                      data.zones[zoneKey].forEach((item: any, i: number) => {
                        if (!item.props) item.props = {};
                        if (!item.props.id) item.props.id = `item-${zoneKey}-${Date.now()}-${i}`;
                      });
                    }
                  });
                }
                return data;
              };

              if (activeTopic.content) {
                try {
                  const parsed = JSON.parse(activeTopic.content);
                  if (parsed && typeof parsed === 'object' && ('content' in parsed || 'zones' in parsed)) {
                    builderData = sanitizeBuilderData(parsed);
                  }
                } catch {
                  // Not valid JSON, will fallback to MarkdownRenderer
                }
              }
              if (builderData) {
                return <Renderer data={builderData} config={blocksConfig} />;
              }
              return <MarkdownRenderer content={activeTopic.content ?? ''} />;
            })()}

            <Accordion
              type="multiple"
              className="w-full mt-2"
              value={openTasks}
              onValueChange={(value) => {
                const newOpenTasks = value;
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
                  setActiveTopicIndex={handleNavigateTopic}
                />
              ))}
            </Accordion>
          </div>
        </ContentArea>

        {showTerminal && (
          <Terminal
            className="hidden lg:flex w-1/3 xl:w-[40%] bg-white/[0.03] backdrop-blur-2xl border-white/10 rounded-xl overflow-hidden shadow-2xl flex-col"
            sequence={false}
            asPre={false}
            startOnView={false}
            title={<span className="text-xs font-mono text-muted-foreground tracking-wider">terminal — ttyS0</span>}
            action={
              <div className="flex items-center gap-3">
                {isRunning && termStats?.speed && (
                  <div className="text-xs font-mono text-muted-foreground flex items-center gap-1.5 bg-muted/30 px-2 py-0.5 rounded border border-border/20">
                    <Activity className="w-3 h-3" />
                    {termStats.speed} mIPS
                  </div>
                )}
                <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-muted-foreground/40'}`} />
              </div>
            }
          >
            {downloadProgress && downloadProgress.phase !== 'done' && (
              <div className="shrink-0 px-4 py-2 bg-muted/20 border-b border-border/30">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono text-muted-foreground tracking-wide">
                    {downloadProgress?.phase === 'decompressing' ? 'Decompressing state…' : `Downloading state… ${downloadProgress?.percent ?? 0}%`}
                  </span>
                  {downloadProgress?.phase === 'decompressing' && (
                    <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin" />
                  )}
                </div>
                <div className="w-full h-1.5 bg-muted/50 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-foreground/80 rounded-full transition-all duration-200 ease-out"
                    style={{ width: downloadProgress?.phase === 'decompressing' ? '100%' : `${downloadProgress?.percent ?? 0}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 relative overflow-hidden p-2 min-h-0 bg-black"><TerminalPanel /></div>

            {/* Footer Connect Button matching mockup */}
            <div className="h-14 border-t border-border/40 bg-card/30 flex items-center justify-between px-6 shrink-0 relative z-20">
              <Button variant={isRunning ? 'destructive' : 'default'} size="sm" onClick={handleTerminalToggle} disabled={isStarting} className={`shadow-md ${!isRunning ? 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white border-0' : ''}`}>
                {isStarting ? (
                  <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Starting...</>
                ) : (
                  <><Power className="w-3.5 h-3.5 mr-1.5" /> {isRunning ? 'Disconnect' : 'Connect'}</>
                )}
              </Button>
            </div>
          </Terminal>
        )}
      </div>
    </div>
  );
};

import { LabTaskItem } from './lab-task-item';