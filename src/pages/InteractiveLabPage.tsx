import { useEffect, useState, useMemo } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { V86Terminal } from '@/components/terminal/V86Terminal';
import { useTaskManager } from '@/hooks/useTaskManager';
import { ModuleSidebar } from '@/components/ui/ModuleSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import type { ModuleData, Task, Topic } from '@/lib/types';
import { Play, ChevronRight, Loader2, RotateCcw, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { fetchModuleBySlug, fetchUserProgress, saveUserProgress } from '@/lib/api';

type UITask = Task & { status: 'pending' | 'passed' | 'failed' };
type UITopic = Omit<Topic, 'tasks'> & { tasks: UITask[] };
type UIModuleData = Omit<ModuleData, 'topics'> & { topics: UITopic[] };

export default function InteractiveLabPage() {
  const { slug } = useParams<{ slug: string; }>();
  const { user } = useAuth();

  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [moduleData, setModuleData] = useState<UIModuleData | null>(null);
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permanentlyPassed, setPermanentlyPassed] = useState<Set<string>>(new Set());

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);
    return () => managerInstance.terminate();
  }, []);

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
          const passedSet = new Set<string>();
          Object.entries(userProgress).forEach(([taskId, status]) => {
            if (status === 'passed') passedSet.add(taskId);
          });
          setPermanentlyPassed(passedSet);
        }

        const assembledModule: UIModuleData = {
          ...modData,
          topics: (topicsData || []).map((topic: any) => ({
            ...topic,
            tasks: (topic.tasks || [])
              .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0))
              .map((task: any) => ({
                ...task,
                status: userProgress[task.id] || 'pending'
              }))
          }))
        };
        setModuleData(assembledModule);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadModuleData();
  }, [slug, user?.id]);

  const activeTopic = moduleData?.topics[activeTopicIndex];

  // Find the first incomplete task in the active topic (sequential unlock)
  const activeTask = useMemo(() => {
    if (!activeTopic?.tasks?.length) return undefined;
    return activeTopic.tasks.find(t => t.status !== 'passed') || activeTopic.tasks[activeTopic.tasks.length - 1];
  }, [activeTopic]);

  const updateTaskStatus = async (taskId: string, status: 'pending' | 'passed' | 'failed') => {
    setModuleData(prev => {
      if (!prev) return prev;
      const newTopics = [...prev.topics];
      const topicIndex = newTopics.findIndex(t => t.tasks.some(tsk => tsk.id === taskId));
      if (topicIndex === -1) return prev;

      const taskIndex = newTopics[topicIndex].tasks.findIndex(t => t.id === taskId);
      const currentTask = newTopics[topicIndex].tasks[taskIndex];

      if (currentTask.status !== 'passed' && status === 'passed') {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }

      const newTasks = [...newTopics[topicIndex].tasks];
      newTasks[taskIndex] = { ...currentTask, status };
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks: newTasks };
      return { ...prev, topics: newTopics };
    });

    if (user && status !== 'pending' && !permanentlyPassed.has(taskId)) {
      try {
        await saveUserProgress(user.id, taskId, status);
        if (status === 'passed') {
          setPermanentlyPassed(prev => new Set(prev).add(taskId));
        }
      } catch (err) {
        console.error("Failed to save progress:", err);
      }
    }
  };

  const { runTest, runSetup } = useTaskManager(manager, activeTask, updateTaskStatus);

  const handleReattempt = () => {
    if (!activeTask) return;
    updateTaskStatus(activeTask.id, 'pending');
    runSetup(activeTask);
  };

  if (error) return <Navigate to="/modules" replace />;

  if (loading || !moduleData || !activeTopic) {
    return (
      <div className="min-h-screen bg-[#030712] text-blue-400 font-mono flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="animate-pulse">Loading Mission Files...</p>
      </div>
    );
  }

  const tasks = activeTopic.tasks || [];
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = passedCount === tasks.length;
  const isPassed = activeTask?.status === 'passed';
  const isFailed = activeTask?.status === 'failed';
  const hasNextTopic = activeTopicIndex < (moduleData.topics?.length || 0) - 1;
  const activeTaskIndex = tasks.findIndex(t => t.id === activeTask?.id);

  return (
    <div className="flex h-screen w-full bg-[#030712] text-white overflow-hidden font-sans">
      <div className="w-1/2 flex border-r border-blue-500/20 bg-[#0a0f1c] z-10">
        <ModuleSidebar
          moduleTitle={moduleData.title}
          topics={moduleData.topics as any}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
        />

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

              {/* Task progress indicator */}
              {tasks.length > 1 && (
                <div className="flex items-center gap-2">
                  {tasks.map((t, i) => (
                    <div key={t.id} className="flex items-center gap-1">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                        t.status === 'passed'
                          ? 'bg-green-500/20 border-green-500/50 text-green-400'
                          : t.id === activeTask?.id
                            ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                            : 'bg-gray-900 border-gray-700 text-gray-600'
                      }`}>
                        {t.status === 'passed' ? '✓' : i + 1}
                      </div>
                      {i < tasks.length - 1 && (
                        <div className={`w-6 h-0.5 ${t.status === 'passed' ? 'bg-green-500/40' : 'bg-gray-700'}`} />
                      )}
                    </div>
                  ))}
                  <span className="text-xs text-gray-500 ml-2 font-mono">{passedCount}/{tasks.length}</span>
                </div>
              )}

              {/* Completed tasks - collapsed */}
              {tasks.filter(t => t.status === 'passed' && t.id !== activeTask?.id).map(t => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-sm text-green-400/80 line-through">{t.title}</span>
                </div>
              ))}

              {/* Active task card */}
              {activeTask && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {allTasksPassed ? 'All Tasks Completed!' : `Mission Objective${tasks.length > 1 ? ` (${activeTaskIndex + 1}/${tasks.length})` : ''}`}
                  </h3>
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
                              onClick={handleReattempt}
                              variant="neonOutline"
                              size="sm"
                              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                            >
                              <RotateCcw className="w-3 h-3 mr-2" /> Re-attempt
                            </Button>

                            {/* Show "Next Topic" only when ALL tasks in topic are passed */}
                            {allTasksPassed && hasNextTopic && (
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

      <div className="w-1/2 relative bg-black flex flex-col h-full overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-blue-900/10 via-black to-black pointer-events-none" />
        <div className="flex-1 relative w-full h-full flex flex-col p-6">
          <V86Terminal manager={manager} title="Mission Terminal" port={0} />
        </div>
      </div>
    </div>
  );
}