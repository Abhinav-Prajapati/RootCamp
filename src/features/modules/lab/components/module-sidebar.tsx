import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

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
        <div className="flex flex-col h-full w-full px-4 pt-5 pb-3">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-4 px-2">
            {moduleTitle || "Topics"}
          </p>

          <div className="flex-1 overflow-y-auto flex flex-col gap-1 lab-scrollbar pr-1">
            {topics.map((topic, index) => {
              const isActive = index === activeTopicIndex;
              const topicProgress = getTopicProgress(topic);
              const isCompleted = topicProgress >= 100;
              const totalTasks = topic.tasks?.length || 0;
              const passedTasks = topic.tasks?.filter((t: any) => t.status === 'passed').length || 0;

              return (
                <button
                  type="button"
                  key={topic.id}
                  onClick={() => onSelectTopic(index)}
                  className={`relative w-full text-left px-3 py-3 rounded-lg flex items-center justify-between gap-3 transition-all duration-200 outline-none
                    ${isActive ? 'bg-indigo-500/10 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]' : 'hover:bg-muted/50 border border-transparent'}`}
                >
                  <span className={`text-sm font-medium leading-snug truncate block w-full
                    ${isActive ? 'text-indigo-50' : 'text-muted-foreground group-hover:text-foreground'}`}
                  >
                    {topic.title}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : isActive ? (
                    <div className="w-4 h-4 rounded-full border-2 border-indigo-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-32 shrink-0 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col justify-center px-5">
        <div className="flex flex-col w-full gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              Module Progress
            </p>
            <span className="text-sm font-bold text-foreground">{overallProgress}%</span>
          </div>
          
          <span className="text-sm text-muted-foreground">
            {completedTopics} / {totalTopics} topics completed
          </span>

          <div className="h-1.5 w-full mt-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
};