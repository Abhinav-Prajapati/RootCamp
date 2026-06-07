import React from 'react';
import { Frame } from '@/components/ui/frame';
import { RadialProgress } from '@/components/ui/radial-progress';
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

/**
 * Compute per-topic progress as a percentage (0–100).
 * - Topics with tasks: passedTasks / totalTasks
 * - Topics without tasks: 0% or 100% based on completion status
 * - Completed topics always show 100%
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
  // Overall module progress: sum of all per-topic progress / number of topics
  const totalTopics = topics.length;
  const overallProgress = totalTopics === 0
    ? 0
    : Math.round(topics.reduce((sum, topic) => sum + getTopicProgress(topic), 0) / totalTopics);
  const completedTopics = topics.filter(t => t.status === 'completed').length;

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
              const topicProgress = getTopicProgress(topic);
              const isCompleted = topicProgress >= 100;
              const totalTasks = topic.tasks?.length || 0;
              const passedTasks = topic.tasks?.filter((t: any) => t.status === 'passed').length || 0;

              return (
                <button
                  type="button"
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
                    {/* Radial progress indicator */}
                    <RadialProgress
                      value={topicProgress}
                      size={16}
                      strokeWidth={1.5}
                    />

                    <div className="flex flex-col flex-1 min-w-0">
                      <span className={`text-[13px] font-exo font-medium leading-snug truncate block w-full
                        ${isActive ? 'text-cyan-50' : 'text-cyan-200/50 group-hover:text-cyan-200/80'}`}
                      >
                        {topic.title}
                      </span>

                      <span className={`text-[10px] font-exo mt-0.5 tracking-wider truncate block w-full
                        ${isCompleted
                          ? 'text-emerald-400/60'
                          : isActive ? 'text-cyan-400/40' : 'text-cyan-700/60'
                        }`}
                      >
                        {totalTasks > 0 ? `${passedTasks} / ${totalTasks} tasks` : (isCompleted ? 'Completed' : (isActive ? 'Reading Topic' : 'Pending'))}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </SidebarFrame>

      <SidebarFrame className="h-32 shrink-0">
        <div className="flex h-full w-full px-5 py-4 items-center gap-4">
          {/* Module-level radial progress */}
          <RadialProgress
            value={overallProgress}
            size={44}
            strokeWidth={2.5}
          />

          <div className="flex flex-col flex-1 min-w-0 gap-1.5">
            <p className="text-[9px] uppercase tracking-[0.2em] text-cyan-500/50 font-orbitron font-semibold">
              Module Progress
            </p>
            <span className="text-[11px] text-cyan-400/40 font-exo">
              {completedTopics} / {totalTopics} topics completed
            </span>

            {/* Thin linear bar as secondary indicator */}
            <div className="h-1 w-full rounded-full bg-cyan-900/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500/60 to-cyan-400/80 transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        </div>
      </SidebarFrame>
    </>
  );
};