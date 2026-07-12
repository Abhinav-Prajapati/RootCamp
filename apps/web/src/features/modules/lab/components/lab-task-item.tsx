import { ChevronRight, Play, RotateCcw, Check } from 'lucide-react';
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
    } else {
      updateTaskStatus(task.id, 'failed');
      toast.error("Incorrect Flag", {
        description: "The flag you entered is incorrect. Try again!",
        duration: 3000,
      });
    }
  };

  useEffect(() => {
    if (isFailed) {
      const timer = setTimeout(() => {
        updateTaskStatus(task.id, 'pending');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isFailed, task.id, updateTaskStatus]);

  const borderStyle = isPassed
    ? "border-emerald-500/40 bg-emerald-500/[0.04]"
    : isFailed
      ? "border-rose-500/40 bg-rose-500/[0.04]"
      : "border-border/50 bg-card/40 hover:border-teal-500/30";

  return (
    <AccordionItem
      value={task.id}
      className={`border rounded-xl mb-3 px-0 shadow-sm overflow-hidden transition-all duration-200 ${borderStyle}`}
    >
      <AccordionTrigger className="hover:no-underline px-3.5 sm:px-5 py-3 sm:py-3.5 border-b border-border/40 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full pr-2 sm:pr-4 gap-2 text-left">
          <div className="flex items-center gap-2.5 min-w-0">
            {task.isCtf ? (
              <span className="font-mono text-xs uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-rose-500/40 bg-rose-500/15 text-rose-300 shadow-[0_0_10px_rgba(225,85,84,0.15)] shrink-0">
                CTF
              </span>
            ) : (
              <span className="font-mono text-xs uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 shrink-0">
                TASK
              </span>
            )}
            {isPassed && <Check className="size-4 text-emerald-400 shrink-0" />}
            <span
              className={`text-sm sm:text-base font-medium truncate ${
                isPassed ? 'text-emerald-300' : isFailed ? 'text-rose-300' : 'text-foreground'
              }`}
            >
              {task.title}
            </span>
          </div>
          {task.xp > 0 && (
            <span className={`font-mono tabular-nums text-xs font-bold px-2.5 py-0.5 rounded-full border shrink-0 self-start sm:self-center ${
              isPassed
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}>
              +{task.xp} XP
            </span>
          )}
        </div>
      </AccordionTrigger>

      <AccordionContent className="pt-3.5 px-3.5 sm:px-5 pb-4">
        <MarkdownRenderer content={task.description || ""} />

        <div className="mt-4">
          {task.isCtf && !isPassed && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4 bg-muted/20 p-1.5 rounded-lg border border-border/40">
              <label htmlFor={`flag-input-${task.id}`} className="sr-only">
                Enter CTF flag for {task.title}
              </label>
              <Input
                id={`flag-input-${task.id}`}
                placeholder="flag{...}"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                className="bg-transparent border-0 h-9 shadow-none focus-visible:ring-0 text-xs sm:text-sm text-foreground flex-1 font-mono"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFlagSubmit();
                }}
                data-testid="flag-input"
              />
              <Button
                onClick={handleFlagSubmit}
                size="sm"
                className="bg-rose-600/90 hover:bg-rose-600 text-white shadow-sm transition-colors h-8 px-3.5 w-full sm:w-auto font-mono text-xs"
              >
                Submit
              </Button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {isPassed ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    updateTaskStatus(task.id, 'pending');
                    runSetup(task);
                  }}
                  className="border border-border/40"
                >
                  <RotateCcw className="mr-2 size-4" /> Redo
                </Button>
                {allTasksPassed && hasNextTopic && isLastTask && (
                  <Button
                    variant="default"
                    size="sm"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.25)]"
                    onClick={() => setActiveTopicIndex((i: number) => i + 1)}
                  >
                    Next Topic <ChevronRight className="ml-2 size-4" />
                  </Button>
                )}
              </>
            ) : (
              !task.isCtf && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => runTest(task)}
                  className="bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/35 shadow-sm transition-all duration-200"
                >
                  <Play className="mr-2 size-4" /> Check Solution
                </Button>
              )
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
