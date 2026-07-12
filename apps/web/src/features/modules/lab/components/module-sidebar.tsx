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
    <div className="flex-1 h-full min-h-0 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col justify-between">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Header with module title */}
        <div className="px-3.5 pt-4 pb-3 border-b border-white/[0.06] flex items-center gap-2.5 shrink-0">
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
        <div className="flex-1 min-h-0 flex flex-col px-2 pt-3 pb-2">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-2.5 px-2">
            Topics
          </p>

          <div className="flex-1 overflow-y-auto flex flex-col gap-1 lab-scrollbar">
            {topics.map((topic, index) => {
              const isActive = index === activeTopicIndex;
              const topicProgress = getTopicProgress(topic);
              const isCompleted = topicProgress >= 100;

              return (
                <button
                  type="button"
                  key={topic.id}
                  onClick={() => onSelectTopic(index)}
                  className={`relative w-full text-left px-2.5 py-2.5 rounded-lg min-h-[40px] flex items-center gap-2.5 transition-all duration-200 outline-none group
                    ${isActive
                      ? 'bg-teal-500/[0.06] border border-teal-500/30 shadow-[0_0_15px_rgba(20,184,166,0.06)]'
                      : 'hover:bg-muted/30 border border-transparent'}`}
                >
                  {/* Status icon */}
                  <div className="shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="size-4 text-emerald-400" />
                    ) : isActive ? (
                      <div className="size-3.5 rounded-full border border-teal-500/60 bg-teal-500/20 flex items-center justify-center shadow-[0_0_8px_rgba(20,184,166,0.35)]">
                        <div className="size-1.5 rounded-full bg-teal-400" />
                      </div>
                    ) : (
                      <Circle className="size-4 text-muted-foreground/40" />
                    )}
                  </div>
                  <span className={`text-sm leading-snug truncate block w-full
                    ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground group-hover:text-foreground/80'}`}
                  >
                    {topic.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progress section docked at the bottom of left sidebar */}
      <div className="shrink-0 border-t border-white/[0.08] bg-black/20 px-3.5 py-3.5">
        <div className="flex flex-col w-full gap-2.5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground font-semibold">
              Module Progress
            </p>
            <span className={`font-mono text-xs font-semibold tabular-nums ${
              overallProgress === 100 ? 'text-emerald-400' : overallProgress > 0 ? 'text-teal-400' : 'text-foreground'
            }`}>
              {overallProgress}%
            </span>
          </div>

          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {completedTopics} / {totalTopics} topics completed
          </span>

          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                overallProgress > 0
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-400 shadow-[0_0_10px_rgba(20,184,166,0.35)]'
                  : 'bg-foreground'
              }`}
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};