import { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { LinuxEmulatorManager } from '@/emulator-manager';
import { V86Terminal } from '@/components/terminal/V86Terminal';
import { useTaskGrader } from '@/hooks/useTaskGrader';
import { ModuleSidebar } from '@/components/ui/ModuleSidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { modulesData } from '@/lib/module-data';
import type { ModuleData, Task } from '@/lib/types';
import { TerminalSquare, Play, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TerminalPage() {
  const { slug } = useParams<{ slug: string }>();
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);

  // Load module data based on slug
  const [moduleData, setModuleData] = useState<ModuleData | null>(null);
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);

  useEffect(() => {
    if (slug && modulesData[slug]) {
      // Deep clone to avoid mutating the source constant
      setModuleData(JSON.parse(JSON.stringify(modulesData[slug])));
    }
  }, [slug]);

  const activeTopic = moduleData?.topics[activeTopicIndex];

  // Grade task callback
  const updateTaskStatus = (taskId: string, status: Task['status']) => {
    setModuleData(prev => {
      if (!prev) return prev;

      const newTopics = [...prev.topics];
      const topicIndex = newTopics.findIndex(t => t.task.id === taskId);

      if (topicIndex === -1) return prev;

      const currentTask = newTopics[topicIndex].task;

      // Fire confetti if newly passed
      if (currentTask.status !== 'passed' && status === 'passed') {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }

      // Update the specific task status
      newTopics[topicIndex] = {
        ...newTopics[topicIndex],
        task: { ...currentTask, status }
      };

      return { ...prev, topics: newTopics };
    });
  };

  const { runTest } = useTaskGrader(manager, updateTaskStatus);

  // Initialize Emulator
  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);
    return () => managerInstance.terminate();
  }, []);

  if (!slug || !modulesData[slug]) {
    return <Navigate to="/modules" replace />;
  }

  if (!moduleData || !activeTopic) return <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center">Loading Mission...</div>;

  const isPassed = activeTopic.task.status === 'passed';
  const isFailed = activeTopic.task.status === 'failed';
  const hasNextTopic = activeTopicIndex < moduleData.topics.length - 1;

  return (
    <div className="flex h-screen w-full bg-[#030712] text-white overflow-hidden font-sans">

      {/* LEFT HALF: Navigation & Topic Content (50% Width) */}
      <div className="w-1/2 flex border-r border-blue-500/20 bg-[#0a0f1c] z-10">

        {/* Pane 1: Navigation Sidebar */}
        <ModuleSidebar
          moduleTitle={moduleData.title}
          topics={moduleData.topics}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
        />

        {/* Pane 2: Topic Content Area (Fills remaining space in left half) */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto p-8">
            <div className="mb-8">
              <h2 className="text-sm font-mono text-blue-400 mb-2">TOPIC {activeTopicIndex + 1}</h2>
              <h1 className="text-3xl font-bold tracking-tight text-gray-100">{activeTopic.title}</h1>
            </div>

            <div className="space-y-6 text-gray-300 leading-relaxed text-sm">
              <section>
                <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                  <TerminalSquare className="w-4 h-4 text-blue-400" /> Explanation
                </h3>
                <p>{activeTopic.explanation}</p>
              </section>

              <section className="bg-blue-900/10 border border-blue-500/20 rounded-lg p-4">
                <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">Example</h3>
                <pre className="font-mono text-xs text-gray-300 whitespace-pre-wrap">{activeTopic.example}</pre>
              </section>

              <hr className="border-gray-800" />

              <section>
                <h3 className="text-lg font-semibold text-white mb-2">Mission Objective</h3>
                <Card className={isPassed ? 'bg-green-500/10 border-green-500/30' : isFailed ? 'bg-red-500/10 border-red-500/30' : 'bg-gray-900 border-gray-800'}>
                  <CardContent className="pt-6">
                    <p className="mb-4">{activeTopic.task.description}</p>

                    <div className="flex items-center justify-between mt-6">
                      {isPassed ? (
                        <div className="flex items-center gap-4 w-full">
                          <span className="text-green-400 font-bold text-sm">✓ Mission Accomplished</span>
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
                          onClick={() => runTest(activeTopic.task)}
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
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT HALF: Terminal Area (50% Width) */}
      <div className="w-1/2 relative bg-black flex flex-col h-full overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-blue-900/10 via-black to-black pointer-events-none" />

        {/* The terminal itself taking up the flex space */}
        <div className="flex-1 relative w-full h-full flex flex-col">
          <V86Terminal manager={manager} title="Mission Terminal" port={0} />
        </div>
      </div>
    </div>
  );

}