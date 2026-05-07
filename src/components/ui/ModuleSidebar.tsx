import React from 'react';
import { CheckCircle2, CircleDashed, Lock } from 'lucide-react';
import { type Topic, type Task } from '@/lib/types';

type SidebarTask = Task & { status?: 'pending' | 'passed' | 'failed' };
type SidebarTopic = Omit<Topic, 'tasks'> & { tasks?: SidebarTask[] };

interface ModuleSidebarProps {
  moduleTitle: string;
  topics: SidebarTopic[];
  activeTopicIndex: number;
  onSelectTopic: (index: number) => void;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  moduleTitle,
  topics,
  activeTopicIndex,
  onSelectTopic
}) => {
  return (
    <div className="w-64 lg:w-72 bg-[#0a0f1c] border-r border-blue-500/20 flex flex-col h-full z-10 shrink-0">
      <div className="h-14 border-b border-blue-500/10 flex items-center px-4 bg-black/20 shrink-0">
        <h1 className="text-sm font-bold text-blue-400 uppercase tracking-wider truncate">
          {moduleTitle}
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
        {topics.map((topic, index) => {
          const isActive = index === activeTopicIndex;
          const tasks = topic.tasks || [];
          const totalTasks = tasks.length;
          const passedTasks = tasks.filter(t => t.status === 'passed').length;
          const allPassed = totalTasks > 0 && passedTasks === totalTasks;

          // Previous topic must have all tasks passed to unlock
          const prevTopic = index > 0 ? topics[index - 1] : null;
          const prevTasks = prevTopic?.tasks || [];
          const prevAllPassed = prevTasks.length > 0 && prevTasks.every(t => t.status === 'passed');
          const isLocked = index > 0 && !prevAllPassed;

          return (
            <button
              key={topic.id}
              disabled={isLocked}
              onClick={() => onSelectTopic(index)}
              className={`flex items-center gap-3 w-full text-left p-3 rounded-lg border transition-all duration-200 ${isActive
                ? 'bg-blue-500/10 border-blue-500/50 text-white'
                : isLocked
                  ? 'bg-gray-900/20 border-transparent text-gray-600 cursor-not-allowed'
                  : 'bg-gray-900/50 border-gray-800 text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
            >
              {allPassed ? (
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              ) : isLocked ? (
                <Lock className="w-4 h-4 text-gray-600 shrink-0" />
              ) : (
                <CircleDashed className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-gray-500'}`} />
              )}

              <div className="flex flex-col overflow-hidden flex-1">
                <span className={`text-sm font-medium truncate ${allPassed && !isActive ? 'line-through opacity-70' : ''}`}>
                  {topic.title}
                </span>
                {totalTasks > 1 && (
                  <span className={`text-[10px] font-mono mt-0.5 ${
                    allPassed ? 'text-green-500/60' : passedTasks > 0 ? 'text-blue-400/60' : 'text-gray-600'
                  }`}>
                    {passedTasks}/{totalTasks} tasks
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};