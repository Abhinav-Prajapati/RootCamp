import { ArrowLeft,CheckCircle2, Circle } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';

interface ModuleSidebarProps {
  topics: any[];
  activeTopicIndex: number;
  onSelectTopic: (index: number) => void;
  moduleTitle?: string;
}

/**
 * Compute per-topic progress as a percentage (0–100).
 */
function getTopicProgress(topic: any): number {
  if (topic.status === 'completed') return 100;

  const totalTasks = topic.tasks?.length || 0;
  if (totalTasks === 0) return 0;

  const passedTasks = topic.tasks.filter((t: any) => t.status === 'passed').length;
  return Math.round((passedTasks / totalTasks) * 100);
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  topics, activeTopicIndex, onSelectTopic, moduleTitle
}) => {
  const totalTopics = topics.length;
  const overallProgress = totalTopics === 0
    ? 0
    : Math.round(topics.reduce((sum, topic) => sum + getTopicProgress(topic), 0) / totalTopics);
  const completedTopics = topics.filter(t => t.status === 'completed').length;

  return (
    <>
      <div className="flex-1 min-h-0 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex flex-col h-full w-full">
          {/* Header with module title */}
          <div className="px-5 pt-5 pb-4 border-b border-white/[0.06] flex items-center gap-3">
            <Link
              to="/modules"
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h2 className="text-sm font-semibold text-foreground truncate">
              {moduleTitle || "Module"}
            </h2>
          </div>

          {/* Topics list */}
          <div className="flex-1 min-h-0 flex flex-col px-4 pt-4 pb-3">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-3 px-2">
              Topics
            </p>

            <div className="flex-1 overflow-y-auto flex flex-col gap-0.5 lab-scrollbar pr-1">
              {topics.map((topic, index) => {
                const isActive = index === activeTopicIndex;
                const topicProgress = getTopicProgress(topic);
                const isCompleted = topicProgress >= 100;

                return (
                  <button
                    type="button"
                    key={topic.id}
                    onClick={() => onSelectTopic(index)}
                    className={`relative w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-all duration-200 outline-none group
                      ${isActive
                        ? 'bg-teal-500/10 border border-teal-500/25 shadow-[0_0_12px_rgba(20,184,166,0.08)]'
                        : 'hover:bg-white/[0.04] border border-transparent'}`}
                  >
                    {/* Status icon */}
                    <div className="shrink-0">
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                      ) : isActive ? (
                        <div className="w-4 h-4 rounded-full border-2 border-teal-400 bg-teal-400/10" />
                      ) : (
                        <Circle className="w-4 h-4 text-muted-foreground/40" />
                      )}
                    </div>
                    <span className={`text-sm leading-snug truncate block w-full
                      ${isActive ? 'text-teal-50 font-medium' : 'text-muted-foreground group-hover:text-foreground/80'}`}
                    >
                      {topic.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Progress card */}
      <div className="shrink-0 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col px-5 py-4">
        <div className="flex flex-col w-full gap-2.5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground font-semibold">
              Module Progress
            </p>
            <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">{overallProgress}%</span>
          </div>

          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {completedTopics} / {totalTopics} topics completed
          </span>

          <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-400 to-cyan-400 transition-all duration-500 rounded-full"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
};