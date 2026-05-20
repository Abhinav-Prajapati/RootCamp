import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Frame } from '@/components/ui/frame';
import { type Paths } from '@/utils/frame';
import { SidebarFrame } from './lab-frame';
import { Trophy } from 'lucide-react';

const activeTopicPaths: Paths = [
  {
    "show": true,
    "style": {
      "strokeWidth": "1",
      "stroke": "rgba(6, 182, 212, 0.4)",
      "fill": "rgba(6, 182, 212, 0.1)"
    },
    "path": [
      ["M", "0", "8"],
      ["L", "8", "0"],
      ["L", "100%", "0"],
      ["L", "100%", "100% - 8"],
      ["L", "100% - 8", "100%"],
      ["L", "0", "100%"],
      ["L", "0", "8"]
    ]
  }
];

interface ModuleSidebarProps {
  topics: any[];
  activeTopicIndex: number;
  onSelectTopic: (index: number) => void;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  topics, activeTopicIndex, onSelectTopic,
}) => {
  const totalModuleTasks = topics.reduce((acc, topic) => acc + (topic.tasks?.length || 0), 0);
  const totalModulePassedTasks = topics.reduce((acc, topic) => acc + (topic.tasks?.filter((t: any) => t.status === 'passed').length || 0), 0);
  const progressPercent = totalModuleTasks === 0 ? 0 : Math.round((totalModulePassedTasks / totalModuleTasks) * 100);

  return (
    <>
      <SidebarFrame className="flex-1 min-h-0">
        <div className="flex flex-col h-full w-full px-4 pt-6 pb-4">
          {/* Section label - Changed to font-orbitron and bumped from 10px to 11px for clarity */}
          <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-500 font-orbitron font-semibold mb-5 px-2">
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
                  className={`relative w-full text-left px-3 h-14 flex items-center transition-all duration-200 group outline-none
                    ${isActive ? '' : 'rounded-md hover:bg-cyan-950/20'}`}
                >
                  {isActive && (
                    <div className="absolute inset-0 pointer-events-none">
                      <Frame
                        className="w-full h-full drop-shadow-md"
                        paths={activeTopicPaths}
                      />
                    </div>
                  )}

                  <div className="relative z-10 flex items-center gap-2.5 w-full min-w-0">

                    {/* Status indicator - slightly bumped margin to center perfectly with larger text */}
                    {allPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isActive ? (
                      <div className="w-4 h-4 rounded-full border-2 border-cyan-400 shrink-0 bg-cyan-400/10" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-cyan-800/60 shrink-0" />
                    )}

                    <div className="flex flex-col flex-1 min-w-0">
                      {/* Topic Title - Changed to font-exo, text-[14px] (up from xs) */}
                      <span className={`text-[14px] font-exo font-medium leading-snug truncate block w-full
                        ${isActive ? 'text-cyan-50' : 'text-cyan-200/60 group-hover:text-cyan-200/90'}`}
                      >
                        {topic.title}
                      </span>

                      {/* Task subtext - Changed to font-exo, text-[12px] (up from 10px) */}
                      {totalTasks > 0 && (
                        <span className={`text-[12px] font-exo mt-0.5 tracking-wider truncate block w-full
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
      </SidebarFrame>

      <SidebarFrame className="h-40 shrink-0">
        <div className="flex flex-col h-full w-full px-5 py-5 justify-between">
          <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-500 font-orbitron font-semibold">
            Progress Overview
          </p>

          <div>
            <div className="text-2xl font-orbitron font-bold text-cyan-50 tracking-wider">
              {progressPercent}%
            </div>
            <div className="text-[12px] text-cyan-400/60 font-exo mb-3">
              Course Progress
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-[14px] font-orbitron font-bold text-cyan-50">
                  {totalModulePassedTasks} / {totalModuleTasks}
                </div>
                <div className="text-[11px] text-cyan-400/60 font-exo">
                  Tasks Completed
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarFrame>
    </>
  );
};