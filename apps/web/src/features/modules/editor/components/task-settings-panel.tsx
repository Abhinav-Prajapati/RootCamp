import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Task } from "../../types";

interface TaskSettingsPanelProps {
  task: Task;
  topicIndex: number;
  taskIndex: number;
  updateTask?: <K extends keyof Task>(
    topicIndex: number,
    taskIndex: number,
    field: K,
    value: Task[K],
  ) => void;
  removeTask?: (topicIndex: number, taskIndex: number) => void;
}

export function TaskSettingsPanel({
  task,
  topicIndex,
  taskIndex,
  updateTask,
  removeTask,
}: TaskSettingsPanelProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  return (
    <AccordionItem value="task-settings" className="border-b border-border/50">
      <AccordionTrigger className="px-4 py-3 pt-4 hover:no-underline text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        Task Settings
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4 pt-4 flex flex-col gap-6 bg-zinc-950">
        <div className="space-y-2">
          <Label
            htmlFor="task-title"
            className="text-xs font-semibold text-muted-foreground"
          >
            Title
          </Label>
          <Input
            id="task-title"
            value={task.title || ""}
            onChange={(e) =>
              updateTask?.(topicIndex, taskIndex, "title", e.target.value)
            }
            placeholder="Task Title"
            className="h-8 text-xs font-medium text-muted-foreground"
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="task-xp"
            className="text-xs font-semibold text-muted-foreground"
          >
            XP Reward
          </Label>
          <Input
            id="task-xp"
            type="number"
            min="0"
            value={
              task.xp === null || task.xp === undefined
                ? ""
                : String(task.xp)
            }
            onChange={(e) => {
              const val = e.target.value;
              if (val === "" || val === "-") {
                updateTask?.(topicIndex, taskIndex, "xp", 0);
              } else {
                const num = parseInt(val, 10);
                if (!isNaN(num) && num >= 0) {
                  updateTask?.(topicIndex, taskIndex, "xp", num);
                }
              }
            }}
            onBlur={(e) => {
              const val = e.target.value.trim();
              if (val === "" || val === "-") {
                updateTask?.(topicIndex, taskIndex, "xp", 0);
              }
            }}
            className="h-8 text-xs font-medium text-muted-foreground"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="task-setup"
            checked={task.hasSetup || false}
            onCheckedChange={(checked) =>
              updateTask?.(topicIndex, taskIndex, "hasSetup", checked === true)
            }
          />
          <Label
            htmlFor="task-setup"
            className="text-xs font-semibold text-muted-foreground cursor-pointer"
          >
            Require Lifecycle Scripts
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="task-ctf"
            checked={task.isCtf || false}
            onCheckedChange={(checked) =>
              updateTask?.(topicIndex, taskIndex, "isCtf", checked === true)
            }
          />
          <Label
            htmlFor="task-ctf"
            className="text-xs font-semibold text-muted-foreground cursor-pointer"
          >
            Capture The Flag (CTF) Mode
          </Label>
        </div>
        {task.isCtf && (
          <div className="space-y-2 pt-2 border-t border-sidebar-border mt-4">
            <Label
              htmlFor="task-ctf-flag"
              className="text-xs font-semibold text-muted-foreground mt-4 block"
            >
              Expected CTF Flag
            </Label>
            <Input
              id="task-ctf-flag"
              value={task.ctfFlag || ""}
              onChange={(e) =>
                updateTask?.(topicIndex, taskIndex, "ctfFlag", e.target.value)
              }
              placeholder="e.g. ROOT{fl4g}"
              className="h-8 text-xs font-medium text-muted-foreground"
            />
          </div>
        )}
        <div className="pt-2">
          <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="w-full text-xs">
                <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] p-6 sm:p-8 bg-black/60 backdrop-blur-xl border border-white/10">
              <DialogHeader className="mb-2">
                <DialogTitle className="text-xl">Delete Task</DialogTitle>
                <DialogDescription className="text-base pt-2 text-zinc-400">
                  Are you sure you want to delete "{task.title}" completely? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="bg-transparent border-t-0 p-0 m-0 grid grid-cols-2 w-full gap-3 mt-4">
                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    removeTask?.(topicIndex, taskIndex);
                    setIsDeleteDialogOpen(false);
                  }}
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
