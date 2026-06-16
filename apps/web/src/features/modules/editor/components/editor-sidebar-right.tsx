import * as React from "react";
import { Settings } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import type { Topic, ModuleData, Task } from "../../types";

import { ModuleConfigPanel } from "./module-config-panel";
import { TopicSettingsPanel } from "./topic-settings-panel";
import { TaskSettingsPanel } from "./task-settings-panel";

interface EditorSidebarRightProps extends React.ComponentProps<typeof Sidebar> {
  topic?: Topic;
  topicIndex?: number;
  updateTopic?: <K extends keyof Topic>(index: number, field: K, value: Topic[K]) => void;
  deleteTopic?: (index: number) => void;
  addTaskToTopic?: (topicIndex: number) => void;
  updateTask?: <K extends keyof Task>(
    topicIndex: number,
    taskIndex: number,
    field: K,
    value: Task[K],
  ) => void;
  removeTask?: (topicIndex: number, taskIndex: number) => void;
  mod: ModuleData;
  setMod: (mod: ModuleData) => void;
  activeTopicTab?: string;
}

export function EditorSidebarRight({
  topic,
  topicIndex,
  updateTopic,
  deleteTopic,
  addTaskToTopic,
  updateTask,
  removeTask,
  mod,
  setMod,
  activeTopicTab,
  ...props
}: EditorSidebarRightProps) {
  const isTopicTab = activeTopicTab === "topic-content" || !activeTopicTab;
  const isTaskTab = activeTopicTab?.startsWith("task-");
  let taskIndex = -1;
  let activeTask: Task | undefined;

  if (isTaskTab && topic?.tasks) {
    taskIndex = parseInt(activeTopicTab!.split("-")[1], 10);
    activeTask = topic.tasks[taskIndex];
  }

  return (
    <Sidebar
      side="right"
      collapsible="none"
      className="border-l border-sidebar-border sticky top-0 h-svh w-[300px] shrink-0"
      {...props}
    >
      <SidebarHeader className="border-b border-sidebar-border h-[60px] px-4 flex items-center justify-between flex-row shrink-0">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm">Settings</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="overflow-y-auto lab-scrollbar">
        <Accordion
          type="multiple"
          defaultValue={[
            "builder-components",
            "builder-fields",
            "module-config",
            "topic-settings",
            "task-settings",
          ]}
          className="w-full"
        >
          {/* Builder Components Accordion */}
          <AccordionItem value="builder-components" className="border-none">
            <AccordionTrigger className="px-4 py-3 pt-6 hover:no-underline text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              Components
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <div id="builder-components-target" className="min-h-[100px]" />
            </AccordionContent>
          </AccordionItem>

          {/* Builder Settings Accordion */}
          <AccordionItem value="builder-fields" className="border-none">
            <AccordionTrigger className="px-4 py-3 pt-6 hover:no-underline text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              Component Settings
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
              <div id="builder-fields-target" className="min-h-[100px]" />
            </AccordionContent>
          </AccordionItem>

          {isTopicTab && (
            <>
              <ModuleConfigPanel mod={mod} setMod={setMod} />
              <TopicSettingsPanel
                topic={topic}
                topicIndex={topicIndex}
                updateTopic={updateTopic}
                deleteTopic={deleteTopic}
              />
            </>
          )}

          {isTaskTab && activeTask && typeof topicIndex === "number" && (
            <TaskSettingsPanel
              task={activeTask}
              topicIndex={topicIndex}
              taskIndex={taskIndex}
              updateTask={updateTask}
              removeTask={removeTask}
            />
          )}
        </Accordion>
      </SidebarContent>
    </Sidebar>
  );
}
