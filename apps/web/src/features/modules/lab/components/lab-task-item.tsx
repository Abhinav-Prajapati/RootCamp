import { ChevronRight, Flag, Play, RotateCcw, Check, Terminal, List } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MarkdownRenderer } from '@/features/builder/components/markdown-renderer';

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
      updateTaskStatus(task.id, 'failed');
      toast.error("Incorrect Flag", {
        description: "The flag you entered is incorrect. Try again!",
        duration: 3000,
      });
    }
  };

  // Remove builder data parsing, use task.description directly

  useEffect(() => {
    if (isFailed) {
      const timer = setTimeout(() => {
        updateTaskStatus(task.id, 'pending');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isFailed, task.id, updateTaskStatus]);

  const baseStyles = isPassed 
    ? "border-emerald-500/50 text-emerald-400"
    : isFailed
      ? "border-red-500/50 text-red-400"
      : "border-blue-500/50 text-blue-100";

  const xpStyles = isPassed
    ? "bg-emerald-500/20 text-emerald-300"
    : task.isCtf
      ? "bg-rose-500/20 text-rose-300"
      : "bg-indigo-500/20 text-indigo-300";

  return (
    <AccordionItem
      value={task.id}
      className={`border rounded-xl mb-4 px-0 shadow-lg backdrop-blur-sm overflow-hidden bg-black/20 transition-colors duration-500 ${baseStyles.split('text-')[0]}`}
    >
      <AccordionTrigger className={`hover:no-underline px-5 py-4 border-b transition-colors duration-500 ${isPassed ? 'border-emerald-500/20' : isFailed ? 'border-red-500/20' : 'border-blue-500/20'}`}>
        <div className="flex items-center justify-between w-full pr-4">
          <div className={`text-lg flex items-center gap-2 transition-colors duration-500 ${baseStyles.split(' ').pop()}`}>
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
        <MarkdownRenderer content={task.description || ""} />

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
