import { ChevronRight, Flag, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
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
    if (flagInput.trim() === task.ctf_flag) {
      updateTaskStatus(task.id, 'passed');
      if (task.cleanup_script) runCleanup(task);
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
      // Not valid JSON, will fallback to MarkdownRenderer
    }
  }

  return (
    <AccordionItem
      value={task.id}
      className={`border rounded-lg mb-2 px-4 ${
        isPassed ? 'border-emerald-500/50 bg-emerald-500/5'
          : isFailed ? 'border-red-500/50 bg-red-500/5'
            : 'border-border/40 bg-card/50 backdrop-blur-xl'
      }`}
    >
      <AccordionTrigger className={`hover:no-underline text-sm font-medium ${isPassed ? 'text-emerald-400' : 'text-foreground'}`}>
        {isPassed ? `${task.title} — Completed` : `${task.is_ctf ? '🚩 CTF - ' : 'Task - '}${task.title}`}
      </AccordionTrigger>
      <AccordionContent>
        {builderData ? (
          <Renderer data={builderData} config={blocksConfig} />
        ) : (
          <MarkdownRenderer content={task.description ?? ''} />
        )}

        <div className="mt-4">
          {task.is_ctf && !isPassed && (
            <div className="flex flex-col gap-2 mb-4">
              <label htmlFor={`flag-input-${task.id}`} className="text-foreground text-sm font-medium">Submit Flag</label>
              <div className="flex gap-2">
                <Input
                  id={`flag-input-${task.id}`}
                  placeholder="e.g. ROOT{...}"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  className="bg-background/40 border-cyan-500/30 h-10"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFlagSubmit();
                  }}
                  data-testid="flag-input"
                />
                <Button onClick={handleFlagSubmit} variant="default" data-testid="flag-submit">
                  <Flag className="w-4 h-4 mr-2" /> Submit
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {isPassed ? (
              <>
                <Button variant="secondary" onClick={() => { updateTaskStatus(task.id, 'pending'); runSetup(task); }}>
                  <RotateCcw className="mr-2 w-4 h-4" /> Redo
                </Button>
                {allTasksPassed && hasNextTopic && isLastTask && (
                  <Button variant="default" className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => setActiveTopicIndex((i: number) => i + 1)}>
                    Next Topic <ChevronRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
              </>
            ) : (
              !task.is_ctf && (
                <Button variant="default" onClick={() => runTest(task)}>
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
