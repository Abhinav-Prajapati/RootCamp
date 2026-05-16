import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ModuleSidebarProps {
  topics: any[];
  activeTopicIndex: number;
  onSelectTopic: (index: number) => void;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  topics, activeTopicIndex, onSelectTopic,
}) => {
  return (
    <div className="flex flex-col h-full w-full px-4 pt-6 pb-4">
      {/* Section label */}
      <p className="text-[10px] uppercase tracking-[0.25em] text-cyan-500 font-semibold mb-5 px-2">
        Topics
      </p>

      {/* Topic list */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-1 scrollbar-thin scrollbar-thumb-cyan-900/40 scrollbar-track-transparent">
        {topics.map((topic, index) => {
          const isActive = index === activeTopicIndex;
          const tasks = topic.tasks || [];
          const totalTasks = tasks.length;
          const passedTasks = tasks.filter((t: any) => t.status === 'passed').length;
          const allPassed = totalTasks > 0 && passedTasks === totalTasks;

          return (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(index)}
              className={`group flex flex-col text-left px-3 py-2.5 rounded transition-all duration-200 border
                ${isActive
                  ? 'bg-cyan-950/50 border-cyan-700/40'
                  : 'bg-transparent border-transparent hover:bg-cyan-950/20'
                }`}
            >
              <div className="flex items-start gap-2.5 w-full">
                {/* Status indicator */}
                {allPassed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                ) : isActive ? (
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-cyan-400 shrink-0 mt-0.5 bg-cyan-400/10" />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full border border-cyan-800/60 shrink-0 mt-0.5" />
                )}

                <div className="flex flex-col min-w-0">
                  <span className={`text-xs font-medium leading-snug
                    ${isActive ? 'text-cyan-50' : 'text-cyan-200/50 group-hover:text-cyan-200/70'}`}
                  >
                    {topic.title}
                  </span>
                  {totalTasks > 0 && (
                    <span className={`text-[10px] mt-1 tracking-wider
                      ${allPassed
                        ? 'text-emerald-400/70'
                        : isActive ? 'text-cyan-400/60' : 'text-cyan-700'
                      }`}
                    >
                      {passedTasks} / {totalTasks} tasks
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};