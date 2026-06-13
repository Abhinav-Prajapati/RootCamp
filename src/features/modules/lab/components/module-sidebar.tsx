import React from 'react';
import { Check, ListTodo } from 'lucide-react';

interface ModuleSidebarProps {
  topics: any[];
  activeTopicIndex: number;
  onSelectTopic: (index: number) => void;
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
  topics, activeTopicIndex, onSelectTopic,
}) => {
  const totalTopics = topics.length;
  const overallProgress = totalTopics === 0
    ? 0
    : Math.round(topics.reduce((sum, topic) => sum + getTopicProgress(topic), 0) / totalTopics);
  const completedTopics = topics.filter(t => t.status === 'completed').length;

  return (
    <>
      <div className="flex-1 min-h-0 bg-card/50 backdrop-blur-xl border border-border/40 rounded-xl overflow-hidden shadow-lg flex flex-col">
        <div className="flex flex-col h-full w-full px-4 pt-5 pb-3">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-4 px-2">
            Topics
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
                  className={`relative w-full text-left px-3 py-3 rounded-lg flex flex-col gap-1 transition-all duration-200 outline-none
                    ${isActive ? 'bg-primary/10 border border-primary/20 shadow-sm' : 'hover:bg-muted/50 border border-transparent'}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-sm font-medium leading-snug truncate block w-full pr-2
                      ${isActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}
                    >
                      {topic.title}
                    </span>
                    {isCompleted ? (
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : totalTasks > 0 ? (
                      <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground shrink-0">
                        <ListTodo className="w-3.5 h-3.5" />
                        <span>{passedTasks}/{totalTasks}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-mono text-muted-foreground shrink-0">{topicProgress}%</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-32 shrink-0 bg-card/50 backdrop-blur-xl border border-border/40 rounded-xl overflow-hidden shadow-lg flex flex-col justify-center px-5">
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

          <div className="h-px w-full mt-2 bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
};