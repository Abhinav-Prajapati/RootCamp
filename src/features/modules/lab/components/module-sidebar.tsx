import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Frame } from '@/components/ui/frame';
import { type Paths } from '@/utils/frame';
import { SidebarFrame } from './lab-frame';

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
        <div className="flex flex-col h-full w-full px-3 pt-5 pb-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/60 font-orbitron font-semibold mb-4 px-3">
            Topics
          </p>

          <div className="flex-1 overflow-y-auto flex flex-col gap-0.5 lab-scrollbar">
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
                    {/* Status indicator */}
                    {allPassed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : isActive ? (
                      <div className="w-3.5 h-3.5 rounded-full border-[1.5px] border-cyan-400 shrink-0 bg-cyan-400/10" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-cyan-800/40 shrink-0" />
                    )}

                    <div className="flex flex-col flex-1 min-w-0">
                      <span className={`text-[13px] font-exo font-medium leading-snug truncate block w-full
                        ${isActive ? 'text-cyan-50' : 'text-cyan-200/50 group-hover:text-cyan-200/80'}`}
                      >
                        {topic.title}
                      </span>

                      {totalTasks > 0 && (
                        <span className={`text-[10px] font-exo mt-0.5 tracking-wider truncate block w-full
                          ${allPassed
                            ? 'text-emerald-400/60'
                            : isActive ? 'text-cyan-400/40' : 'text-cyan-700/60'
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

      <SidebarFrame className="h-32 shrink-0">
        <div className="flex flex-col h-full w-full px-5 py-4 justify-between">
          <p className="text-[9px] uppercase tracking-[0.2em] text-cyan-500/50 font-orbitron font-semibold">
            Progress
          </p>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl font-orbitron font-bold text-cyan-50 tracking-wider">
                {progressPercent}%
              </span>
              <span className="text-[11px] text-cyan-400/40 font-exo">
                {totalModulePassedTasks} / {totalModuleTasks} tasks
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-1 w-full rounded-full bg-cyan-900/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500/60 to-cyan-400/80 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </SidebarFrame>
    </>
  );
};