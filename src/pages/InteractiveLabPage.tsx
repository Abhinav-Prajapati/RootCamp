import { useEffect, useState, useRef } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { V86Terminal } from '@/components/terminal/V86Terminal';
import { useTaskGrader } from '@/hooks/useTaskGrader';
import { ModuleSidebar } from '@/components/ui/ModuleSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import type { ModuleData, Task, Topic } from '@/lib/types';
import { Play, ChevronRight, Loader2, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { fetchModuleBySlug, fetchUserProgress, saveUserProgress } from '@/lib/api';

// We need a local type for the task that includes the UI 'status'
type UITask = Task & { status: 'pending' | 'passed' | 'failed' };
type UITopic = Omit<Topic, 'tasks'> & { tasks: UITask[] };
type UIModuleData = Omit<ModuleData, 'topics'> & { topics: UITopic[] };

export default function InteractiveLabPage() {
  const { slug } = useParams<{ slug: string; }>();
  const { user } = useAuth();
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);

  // Load module data based on slug
  const [moduleData, setModuleData] = useState<UIModuleData | null>(null);
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTerminalReady, setIsTerminalReady] = useState(false);

  useEffect(() => {
    const loadModuleData = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);

      try {
        const { modData, topicsData } = await fetchModuleBySlug(slug);

        let userProgress: Record<string, 'passed' | 'failed'> = {};
        if (user) {
          userProgress = await fetchUserProgress(user.id);
        }

        // Assemble UI Data
        const assembledModule: UIModuleData = {
          ...modData,
          topics: (topicsData || []).map((topic: any) => ({
            ...topic,
            tasks: (topic.tasks || []).map((task: any) => ({
              ...task,
              status: userProgress[task.id] || 'pending'
            }))
          }))
        };

        setModuleData(assembledModule);
      } catch (err: any) {
        console.error("Error loading module:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadModuleData();
  }, [slug, user]);

  const activeTopic = moduleData?.topics[activeTopicIndex];
  const activeTask = activeTopic?.tasks?.[0]; // Assuming 1 task per topic for the UI

  // Grade task callback
  const updateTaskStatus = async (taskId: string, status: 'pending' | 'passed' | 'failed') => {
    // Update UI State
    setModuleData(prev => {
      if (!prev) return prev;

      const newTopics = [...prev.topics];
      const topicIndex = newTopics.findIndex(t => t.tasks.some(tsk => tsk.id === taskId));

      if (topicIndex === -1) return prev;

      const taskIndex = newTopics[topicIndex].tasks.findIndex(t => t.id === taskId);
      const currentTask = newTopics[topicIndex].tasks[taskIndex];

      // Fire confetti if newly passed
      if (currentTask.status !== 'passed' && status === 'passed') {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }

      // Deep clone the tasks array to mutate safely
      const newTasks = [...newTopics[topicIndex].tasks];
      newTasks[taskIndex] = { ...currentTask, status };

      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks: newTasks };
      return { ...prev, topics: newTopics };
    });

    // Save to Database
    if (user && status !== 'pending') {
      try {
        await saveUserProgress(user.id, taskId, status);
      } catch (err) {
        console.error("Failed to save progress:", err);
      }
    }
  };

  const { runTest, runSetup, runCleanup } = useTaskGrader(manager, updateTaskStatus);

  // Task Lifecycle Management
  const prevTaskRef = useRef<UITask | null>(null);
  const pendingSetupRef = useRef<UITask | null>(null);

  useEffect(() => {
    if (!manager || !activeTask) return;

    const taskChanged = prevTaskRef.current?.id !== activeTask.id;
    
    if (taskChanged) {
      // Clean up previous abandoned task
      if (prevTaskRef.current && prevTaskRef.current.status !== 'passed') {
        runCleanup(prevTaskRef.current);
      }
      // Setup new task if not already passed
      if (activeTask.status !== 'passed') {
        if (isTerminalReady) {
          runSetup(activeTask);
        } else {
          pendingSetupRef.current = activeTask;
        }
      } else {
        pendingSetupRef.current = null;
      }
      prevTaskRef.current = activeTask;
    } else {
      // Task is the same, but maybe it just passed
      if (prevTaskRef.current?.status !== 'passed' && activeTask.status === 'passed') {
        runCleanup(activeTask);
        prevTaskRef.current = activeTask;
        pendingSetupRef.current = null;
      }
    }
  }, [activeTask, manager, runSetup, runCleanup, isTerminalReady]);

  // Flush pending setup when terminal becomes ready
  useEffect(() => {
    if (isTerminalReady && pendingSetupRef.current) {
      // Give the emulator an extra tiny buffer to fully restore state
      setTimeout(() => {
        runSetup(pendingSetupRef.current!);
        pendingSetupRef.current = null;
      }, 500);
    }
  }, [isTerminalReady, runSetup]);

  // Track Terminal Readiness
  useEffect(() => {
    if (!manager) return;
    const handleStats = (data: any) => {
      if (Number(data.speed) > 0) {
        setIsTerminalReady(true);
      } else {
        setIsTerminalReady(false);
      }
    };
    manager.on('stats', handleStats);
    return () => manager.off('stats', handleStats);
  }, [manager]);

  // Initialize Emulator
  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);
    return () => managerInstance.terminate();
  }, []);

  if (error) {
    return <Navigate to="/modules" replace />;
  }

  if (loading || !moduleData || !activeTopic) {
    return (
      <div className="min-h-screen bg-[#030712] text-blue-400 font-mono flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="animate-pulse">Loading Mission Files...</p>
      </div>
    );
  }

  const isPassed = activeTask?.status === 'passed';
  const isFailed = activeTask?.status === 'failed';
  const hasNextTopic = activeTopicIndex < (moduleData.topics?.length || 0) - 1;

  return (
    <div className="flex h-screen w-full bg-[#030712] text-white overflow-hidden font-sans">

      {/* LEFT HALF: Navigation & Topic Content (50% Width) */}
      <div className="w-1/2 flex border-r border-blue-500/20 bg-[#0a0f1c] z-10">

        {/* Pane 1: Navigation Sidebar */}
        <ModuleSidebar
          moduleTitle={moduleData.title}
          topics={moduleData.topics as any}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
        />

        {/* Pane 2: Topic Content Area (Fills remaining space in left half) */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-blue-500/40 scrollbar-track-transparent hover:scrollbar-thumb-blue-500/60">
            <div className="mb-8">
              <h2 className="text-sm font-mono text-blue-400 mb-2">TOPIC {activeTopicIndex + 1}</h2>
              <h1 className="text-3xl font-bold tracking-tight text-gray-100">{activeTopic.title}</h1>
            </div>

            <div className="space-y-6 text-gray-300 leading-relaxed text-sm">
              <section>
                <MarkdownRenderer content={activeTopic.content} />
              </section>

              <hr className="border-gray-800" />

              {activeTask && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">Mission Objective</h3>
                  <Card className={isPassed ? 'bg-green-500/10 border-green-500/30' : isFailed ? 'bg-red-500/10 border-red-500/30' : 'bg-gray-900 border-gray-800'}>
                    <CardContent className="pt-6">
                      <div className="text-gray-300 mb-4">
                        <MarkdownRenderer content={activeTask.description} />
                      </div>

                      <div className="flex items-center justify-between mt-6">
                        {isPassed ? (
                          <div className="flex items-center gap-4 w-full">
                            <span className="text-green-400 font-bold text-sm">✓ Completed</span>
                            <Button
                              onClick={() => runTest(activeTask)}
                              variant="neonOutline"
                              size="sm"
                              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                            >
                              <RotateCcw className="w-3 h-3 mr-2" /> Re-attempt
                            </Button>
                            {hasNextTopic && (
                              <Button
                                onClick={() => setActiveTopicIndex(i => i + 1)}
                                className="ml-auto bg-blue-600 hover:bg-blue-500"
                              >
                                Next Topic <ChevronRight className="w-4 h-4 ml-2" />
                              </Button>
                            )}
                          </div>
                        ) : (
                          <Button
                            onClick={() => runTest(activeTask)}
                            className="bg-blue-600 hover:bg-blue-500"
                          >
                            <Play className="w-4 h-4 mr-2" /> Check Solution
                          </Button>
                        )}
                      </div>
                      {isFailed && !isPassed && (
                        <p className="text-red-400 text-xs mt-3 border-t border-red-500/20 pt-2">
                          Tests failed. Check your terminal output and try again.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT HALF: Terminal Area (50% Width) */}
      <div className="w-1/2 relative bg-black flex flex-col h-full overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-blue-900/10 via-black to-black pointer-events-none" />

        {/* The terminal itself taking up the flex space */}
        <div className="flex-1 relative w-full h-full flex flex-col p-6">
          <V86Terminal manager={manager} title="Mission Terminal" port={0} />
        </div>
      </div>
    </div>
  );
}