import { ChevronRight, Flag, Play, RotateCcw, Check, Terminal, List } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Renderer } from '@/features/builder';
import { blocksConfig } from '@/features/builder/blocks.config';

interface LabTaskItemProps {
  task: any;
  taskContext: {
    isPassed: boolean;
    isFailed: boolean;
    allTasksPassed: boolean;
    hasNextTopic: boolean;
    isLastTask: boolean;
  };
  runSetup: (task: any) => void;
  runTest: (task: any) => void;
  runCleanup: (task: any) => void;
  updateTaskStatus: (id: string, status: "pending" | "passed" | "failed") => void;
  setActiveTopicIndex: (i: number | ((prev: number) => number)) => void;
}

export function LabTaskItem({
  task,
  taskContext,
  runSetup,
  runTest,
  runCleanup,
  updateTaskStatus,
  setActiveTopicIndex
}: LabTaskItemProps) {
  const [flagInput, setFlagInput] = useState("");

  const { isPassed, isFailed, allTasksPassed, hasNextTopic, isLastTask } = taskContext;

  const handleFlagSubmit = () => {
    if (flagInput.trim() === task.ctfFlag) {
      updateTaskStatus(task.id, 'passed');
      if (task.cleanupScript) runCleanup(task);
      window.dispatchEvent(new CustomEvent('taskCompleted', { detail: { taskId: task.id, xp: task.xp } }));
    } else {
      toast.error("Incorrect Flag", {
        description: "The flag you entered is incorrect. Try again!",
        duration: 3000,
      });
    }
  };

  let builderData = null;
  if (task.description) {
    try {
      const parsed = JSON.parse(task.description);
      if (parsed && typeof parsed === 'object' && ('content' in parsed || 'zones' in parsed)) {
        builderData = parsed;
      }
    } catch {
      // Fallback to empty renderer if parsing fails
    }
  }

  const baseStyles = isPassed 
    ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-400"
    : isFailed
      ? "border-red-500/50 bg-red-500/5 text-red-400"
      : task.isCtf
        ? "border-rose-500/30 bg-rose-500/5 text-rose-100"
        : "border-indigo-500/30 bg-indigo-500/5 text-indigo-100";

  const xpStyles = isPassed
    ? "bg-emerald-500/20 text-emerald-300"
    : task.isCtf
      ? "bg-rose-500/20 text-rose-300"
      : "bg-indigo-500/20 text-indigo-300";

  return (
    <AccordionItem
      value={task.id}
      className={`border rounded-xl mb-4 px-0 shadow-lg backdrop-blur-sm overflow-hidden ${baseStyles.split('text-')[0]}`}
    >
      <AccordionTrigger className={`hover:no-underline px-5 py-4 border-b ${isPassed ? 'border-emerald-500/10' : task.isCtf ? 'border-rose-500/10' : 'border-indigo-500/10'}`}>
        <div className="flex items-center justify-between w-full pr-4">
          <div className={`text-lg flex items-center gap-2 ${baseStyles.split(' ').pop()}`}>
            {isPassed ? (
              <Check className="w-5 h-5 text-emerald-400" />
            ) : task.isCtf ? (
              <div className="flex items-center gap-1.5 opacity-80">
                <Terminal className="w-4 h-4" />
                <Flag className="w-4 h-4" />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 opacity-80">
                <Terminal className="w-4 h-4" />
                <List className="w-4 h-4" />
              </div>
            )}
            <span className="ml-1">{task.title}</span>
          </div>
          {task.xp > 0 && (
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${xpStyles}`}>
              +{task.xp} XP
            </span>
          )}
        </div>
      </AccordionTrigger>
      
      <AccordionContent className="pt-4 px-5 pb-5">
        {builderData ? (
          <Renderer data={builderData} config={blocksConfig} />
        ) : (
          <p className="text-sm text-neutral-300 mb-4">{task.description}</p>
        )}

        <div className="mt-4">
          {task.isCtf && !isPassed && (
            <div className="flex items-center gap-2 mb-4 bg-black/20 p-1 rounded-md border border-neutral-800">
              <Input
                id={`flag-input-${task.id}`}
                placeholder="flag{...}"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                className="bg-transparent border-0 h-10 shadow-none focus-visible:ring-0 text-sm text-neutral-300 flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFlagSubmit();
                }}
                data-testid="flag-input"
              />
              <Button onClick={handleFlagSubmit} className="bg-rose-600/80 hover:bg-rose-600 text-white shadow-md transition-colors h-9 px-4 mr-1">
                <Flag className="w-3.5 h-3.5 mr-1.5" /> Submit
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            {isPassed ? (
              <>
                <Button variant="secondary" onClick={() => { updateTaskStatus(task.id, 'pending'); runSetup(task); }} className="bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10">
                  <RotateCcw className="mr-2 w-4 h-4" /> Redo
                </Button>
                {allTasksPassed && hasNextTopic && isLastTask && (
                  <Button variant="default" className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg" onClick={() => setActiveTopicIndex((i: number) => i + 1)}>
                    Next Topic <ChevronRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
              </>
            ) : (
              !task.isCtf && (
                <Button variant="default" onClick={() => runTest(task)} className="bg-indigo-600/80 hover:bg-indigo-600 text-white shadow-md transition-colors">
                  <Play className="mr-2 w-4 h-4" /> Check Solution
                </Button>
              )
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
