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
import type { Topic } from "../../types";

interface TopicSettingsPanelProps {
  topic?: Topic;
  topicIndex?: number;
  updateTopic?: <K extends keyof Topic>(index: number, field: K, value: Topic[K]) => void;
  deleteTopic?: (index: number) => void;
}

export function TopicSettingsPanel({
  topic,
  topicIndex,
  updateTopic,
  deleteTopic,
}: TopicSettingsPanelProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  return (
    <AccordionItem value="topic-settings" className="border-b border-border/50">
      <AccordionTrigger className="px-4 py-3 pt-4 hover:no-underline text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        Topic Settings
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4 pt-4 flex flex-col gap-6 bg-zinc-950">
        {topic && typeof topicIndex === "number" ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <Label
                htmlFor="topic-name"
                className="text-xs font-semibold text-muted-foreground whitespace-nowrap"
              >
                Title
              </Label>
              <Input
                id="topic-name"
                value={topic.title || ""}
                onChange={(e) =>
                  updateTopic?.(topicIndex, "title", e.target.value)
                }
                placeholder="Topic Title"
                className="h-8 text-xs font-medium text-muted-foreground flex-1"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="terminal-default"
                checked={topic.addTerminalByDefault ?? false}
                onCheckedChange={(checked) =>
                  updateTopic?.(
                    topicIndex,
                    "addTerminalByDefault",
                    checked === true,
                  )
                }
              />
              <Label
                htmlFor="terminal-default"
                className="text-xs font-semibold text-muted-foreground cursor-pointer"
              >
                Default terminal
              </Label>
            </div>
            <div className="pt-2">
              <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="destructive" className="w-full text-xs">
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Topic
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] p-6 sm:p-8 bg-black/60 backdrop-blur-xl border border-white/10">
                  <DialogHeader className="mb-2">
                    <DialogTitle className="text-xl">Delete Topic</DialogTitle>
                    <DialogDescription className="text-base pt-2 text-zinc-400">
                      Are you sure you want to delete "{topic.title}" completely? This action cannot be undone.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="bg-transparent border-t-0 p-0 m-0 grid grid-cols-2 w-full gap-3 mt-4">
                    <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        deleteTopic?.(topicIndex);
                        setIsDeleteDialogOpen(false);
                      }}
                    >
                      Delete
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </>
        ) : (
          <div className="text-muted-foreground text-sm text-center py-4">
            Select a topic to edit its settings.
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
