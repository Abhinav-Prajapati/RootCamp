import { useState } from 'react';
import { Play, ChevronRight, RotateCcw, Flag } from 'lucide-react';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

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
  toaster: any;
}

export function LabTaskItem({
  task,
  taskContext,
  runSetup,
  runTest,
  runCleanup,
  updateTaskStatus,
  setActiveTopicIndex,
  toaster
}: LabTaskItemProps) {
  const [flagInput, setFlagInput] = useState("");

  const { isPassed, isFailed, allTasksPassed, hasNextTopic, isLastTask } = taskContext;

  const handleFlagSubmit = () => {
    if (flagInput.trim() === task.ctf_flag) {
      updateTaskStatus(task.id, 'passed');
      if (task.cleanup_script) runCleanup(task);
      window.dispatchEvent(new CustomEvent('taskCompleted', { detail: { taskId: task.id, xp: task.xp } }));
    } else {
      toaster.create({
        title: "Incorrect Flag",
        description: "The flag you entered is incorrect. Try again!",
        duration: 3000,
      });
    }
  };

  return (
    <AccordionItem
      value={task.id}
      className={
        isPassed ? '[--color-frame-1-stroke:rgba(52,211,153,0.4)] [--color-frame-1-fill:rgba(52,211,153,0.05)] [--color-frame-2-stroke:rgba(52,211,153,0.8)] [--color-frame-2-fill:rgba(52,211,153,0.15)] [--color-primary:theme(colors.emerald.400)]'
          : isFailed ? '[--color-frame-1-stroke:rgba(248,113,113,0.4)] [--color-frame-1-fill:rgba(248,113,113,0.05)] [--color-frame-2-stroke:rgba(248,113,113,0.8)] [--color-frame-2-fill:rgba(248,113,113,0.15)] [--color-primary:theme(colors.red.400)]'
            : '[--color-frame-1-stroke:rgba(6,182,212,0.3)] [--color-frame-1-fill:rgba(6,182,212,0.05)] [--color-frame-2-stroke:rgba(6,182,212,0.6)] [--color-frame-2-fill:rgba(6,182,212,0.15)] [--color-primary:theme(colors.cyan.400)]'
      }
    >
      <AccordionTrigger className={isPassed ? 'text-emerald-400' : 'text-cyan-50'}>
        {isPassed ? `${task.title} — Completed` : `${task.is_ctf ? '🚩 CTF - ' : 'Task - '}${task.title}`}
      </AccordionTrigger>
      <AccordionContent>
        <MarkdownRenderer content={task.description ?? ''} />

        <div className="mt-4">
          {task.is_ctf && !isPassed && (
            <div className="flex flex-col gap-2 mb-4">
              <label htmlFor={`flag-input-${task.id}`} className="text-cyan-300 text-sm font-semibold">Submit Flag</label>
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
                <Button onClick={handleFlagSubmit} variant="default" shape="simple" data-testid="flag-submit">
                  <Flag className="w-4 h-4 mr-2" /> Submit
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {isPassed ? (
              <>
                <Button variant="secondary" shape="simple" onClick={() => { updateTaskStatus(task.id, 'pending'); runSetup(task); }}>
                  <RotateCcw className="mr-2" /> Redo
                </Button>
                {allTasksPassed && hasNextTopic && isLastTask && (
                  <Button variant="success" shape="simple" onClick={() => setActiveTopicIndex((i: number) => i + 1)}>
                    Next Topic <ChevronRight className="ml-2" />
                  </Button>
                )}
              </>
            ) : (
              !task.is_ctf && (
                <Button variant="default" shape="simple" onClick={() => runTest(task)}>
                  <Play className="mr-2" /> Check Solution
                </Button>
              )
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
