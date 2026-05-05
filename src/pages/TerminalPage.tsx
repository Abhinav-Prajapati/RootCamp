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
import { Play, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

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
              {/* --- NEW MARKDOWN RENDERER --- */}
              <section>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ node, ...props }: any) => <h1 className="text-4xl font-bold text-white mt-6 mb-3" {...props} />,
                    h2: ({ node, ...props }: any) => <h2 className="text-3xl font-bold text-white mt-5 mb-2" {...props} />,
                    h3: ({ node, ...props }: any) => <h3 className="text-2xl font-bold text-white mt-4 mb-2" {...props} />,
                    h4: ({ node, ...props }: any) => <h4 className="text-xl font-bold text-white mt-3 mb-2" {...props} />,
                    h5: ({ node, ...props }: any) => <h5 className="text-lg font-bold text-white mt-2 mb-1" {...props} />,
                    h6: ({ node, ...props }: any) => <h6 className="text-base font-bold text-white mt-2 mb-1" {...props} />,
                    p: ({ node, ...props }: any) => <p className="text-gray-300 leading-relaxed mb-3" {...props} />,
                    strong: ({ node, ...props }: any) => <strong className="font-bold text-white" {...props} />,
                    em: ({ node, ...props }: any) => <em className="italic text-gray-200" {...props} />,
                    code: ({ node, inline, ...props }: any) =>
                      inline ?
                        <code className="bg-gray-800 text-green-400 px-2 py-0.5 rounded text-sm font-mono" {...props} /> :
                        <code className="text-green-400 font-mono text-sm" {...props} />,
                    pre: ({ node, ...props }: any) => (
                      <pre className="bg-[#0a0f1c] border border-blue-500/20 rounded-lg p-4 mb-3 overflow-x-auto" {...props} />
                    ),
                    ul: ({ node, ...props }: any) => <ul className="list-disc list-inside mb-3 space-y-1 ml-2" {...props} />,
                    ol: ({ node, ...props }: any) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-2" {...props} />,
                    li: ({ node, ...props }: any) => <li className="text-gray-300" {...props} />,
                    blockquote: ({ node, ...props }: any) => (
                      <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-400 my-3 bg-blue-500/10 py-2 pr-4 rounded-r" {...props} />
                    ),
                    a: ({ node, ...props }: any) => <a className="text-blue-400 hover:text-blue-300 underline" {...props} />,
                    hr: () => <hr className="my-4 border-gray-700" />,
                    table: ({ node, ...props }: any) => <table className="border-collapse border border-gray-700 my-3" {...props} />,
                    thead: ({ node, ...props }: any) => <thead className="bg-gray-800" {...props} />,
                    tbody: ({ node, ...props }: any) => <tbody {...props} />,
                    tr: ({ node, ...props }: any) => <tr className="border border-gray-700" {...props} />,
                    th: ({ node, ...props }: any) => <th className="border border-gray-700 px-3 py-2 text-left font-bold text-white" {...props} />,
                    td: ({ node, ...props }: any) => <td className="border border-gray-700 px-3 py-2 text-gray-300" {...props} />,
                  }}
                >
                  {activeTopic.content}
                </ReactMarkdown>
              </section>
              {/* ----------------------------- */}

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