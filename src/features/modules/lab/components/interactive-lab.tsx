import { Navigate } from 'react-router-dom';
import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';
import { Play, ChevronRight, Loader2, RotateCcw, CheckCircle2, ChevronDown, ThumbsUp, Bookmark } from 'lucide-react';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { useTaskLifecycle } from '../hooks/useTaskLifecycle';
import { useEmulatorManager } from '../hooks/useEmulatorManager';
import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabUIStore, useLabDerivedTheme } from '../store/lab-ui-store';
import { useTheme } from '@/store/theme-store';
import { useMemo, useState } from 'react';
import { SidebarFrame, ContentFrame, ObjectiveFrame } from './lab-frame';
import { Button } from '@/components/ui/button';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const manager = useEmulatorManager();
  const { user, moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);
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

  const handleReattempt = () => {
    if (!activeTask) return;
    updateTaskStatus(activeTask.id, 'pending');
    runSetup(activeTask);
  };

  const goToNextTopic = () => setActiveTopicIndex(i => i + 1);

  const tasks = activeTopic?.tasks || [];
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const isPassed = activeTask?.status === 'passed';
  const isFailed = activeTask?.status === 'failed';
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;

  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const toggleTask = (id: string) =>
    setExpandedTasks(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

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

            {/* Completed tasks dropdown list */}
            {tasks.filter(t => t.status === 'passed').map(task => (
              <div key={task.id} className="mb-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className="w-full rounded border border-cyan-800/30 bg-cyan-950/15 px-4 py-3 flex items-center justify-between hover:bg-cyan-900/20 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm text-cyan-100 font-medium">{task.description?.split('\n')[0] ?? 'Task'}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-cyan-600 transition-transform duration-200 ${expandedTasks.has(task.id) ? 'rotate-180' : ''}`} />
                </button>
                {expandedTasks.has(task.id) && (
                  <div className="mt-1 px-4 py-3 rounded border border-cyan-800/20 bg-cyan-950/10 text-[13px] text-cyan-100/70 leading-relaxed">
                    <MarkdownRenderer content={task.description ?? ''} />
                  </div>
                )}
              </div>
            ))}

            {/* Active task / Completion card */}
            {activeTask && (
              <ObjectiveFrame 
                className={`p-6 mt-2 pb-7 ${
                  allTasksPassed ? '[--color-frame-1-stroke:rgba(52,211,153,0.4)] [--color-frame-1-fill:rgba(52,211,153,0.05)] [--color-frame-2-stroke:rgba(52,211,153,0.8)] [--color-frame-2-fill:rgba(52,211,153,0.15)]'
                : isFailed ? '[--color-frame-1-stroke:rgba(248,113,113,0.4)] [--color-frame-1-fill:rgba(248,113,113,0.05)] [--color-frame-2-stroke:rgba(248,113,113,0.8)] [--color-frame-2-fill:rgba(248,113,113,0.15)]'
                  : '[--color-frame-1-stroke:rgba(6,182,212,0.3)] [--color-frame-1-fill:rgba(6,182,212,0.05)] [--color-frame-2-stroke:rgba(6,182,212,0.6)] [--color-frame-2-fill:rgba(6,182,212,0.15)]'
                }`}
              >
                {allTasksPassed && (
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
                )}

                <h3 className="text-sm font-semibold mb-2 text-cyan-50 font-orbitron tracking-wide">
                  {allTasksPassed ? 'All Tasks Completed!' : 'Mission Objective'}
                </h3>

                {!allTasksPassed && (
                  <div className="text-[14px] leading-relaxed mb-5 text-cyan-100/80">
                    <MarkdownRenderer content={activeTask.description ?? ''} />
                  </div>
                )}

                <div className="flex items-center gap-3">
                  {isPassed ? (
                    <div className="flex items-center gap-3 w-full">
                      <span className="text-xs font-medium text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                      <Button
                        variant="secondary"
                        shape="flat"
                        onClick={handleReattempt}
                        className="!px-3 !py-1 text-[11px] tracking-wider !mb-0 font-medium"
                      >
                        <RotateCcw className="w-3 h-3 mr-1.5" /> {tasks.length} Re-attempts
                      </Button>
                      {allTasksPassed && hasNextTopic && (
                        <Button
                          variant="default"
                          onClick={goToNextTopic}
                          className="ml-auto !px-4 !py-1.5 text-[13px] !mb-0 font-medium"
                        >
                          Next Topic <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Button
                      variant="default"
                      onClick={() => runTest(activeTask)}
                      className="!px-4 !py-1.5 text-[13px] !mb-0 font-medium"
                    >
                      <Play className="w-3.5 h-3.5 mr-1.5" /> Check Solution
                    </Button>
                  )}
                </div>
              </ObjectiveFrame>
            )}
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