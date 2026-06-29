import { BookOpen, Loader2, Plus, Save, Terminal } from "lucide-react";
import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Accordion,
} from "@/components/ui/accordion";
import type { ModuleData, Topic, Task } from "../../types";
import { ModuleConfigPanel } from "./module-config-panel";
import { TopicSettingsPanel } from "./topic-settings-panel";
import { TaskSettingsPanel } from "./task-settings-panel";

interface EditorSidebarProps extends React.ComponentProps<typeof Sidebar> {
  mod: ModuleData;
  initialModule: ModuleData;
  activeTab: number | "config";
  setActiveTab: (tab: number | "config") => void;
  onCancel: () => void;
  saving: boolean;
  handleSaveToDatabase: () => void;
  isExporting: boolean;
  exportData: () => Promise<void>;
  addTopic: () => void;
  setMod?: (mod: ModuleData | ((prev: ModuleData) => ModuleData)) => void;
  updateTopic?: <K extends keyof Topic>(index: number, field: K, value: Topic[K]) => void;
  deleteTopic?: (index: number) => void;
  updateTask?: <K extends keyof Task>(
    topicIndex: number,
    taskIndex: number,
    field: K,
    value: Task[K],
  ) => void;
  removeTask?: (topicIndex: number, taskIndex: number) => void;
  activeTopicTab?: string;
}

export function EditorSidebar({
  mod,
  initialModule,
  activeTab,
  setActiveTab,
  onCancel,
  saving,
  handleSaveToDatabase,
  isExporting,
  exportData,
  addTopic,
  setMod,
  updateTopic,
  deleteTopic,
  updateTask,
  removeTask,
  activeTopicTab,
  ...props
}: EditorSidebarProps) {
  const isTopicTab = activeTopicTab === "topic-content" || !activeTopicTab;
  const isTaskTab = activeTopicTab?.startsWith("task-");
  let taskIndex = -1;
  let activeTask: Task | undefined;

  const currentTopicIndex = typeof activeTab === 'number' ? activeTab : undefined;
  const currentTopic = currentTopicIndex !== undefined ? mod.topics?.[currentTopicIndex] : undefined;

  if (isTaskTab && currentTopic?.tasks) {
    taskIndex = parseInt(activeTopicTab!.split("-")[1], 10);
    activeTask = currentTopic.tasks[taskIndex];
  }
  const dirtyTopics = React.useMemo(() => {
    return new Set((mod.topics || []).map((topic, index) => {
      const isDirty = JSON.stringify(topic) !== JSON.stringify(initialModule.topics?.[index]);
      return isDirty ? index : -1;
    }).filter(i => i !== -1));
  }, [mod.topics, initialModule.topics]);

  return (
    <Sidebar className="border-r border-sidebar-border" {...props}>
      <SidebarHeader className="border-b border-sidebar-border h-12 justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              asChild
            >
              <div>
                <div className="flex aspect-square size-8 items-center justify-center">
                  <img src="/rootcamp-logo.svg" alt="RootCamp" className="size-7 object-contain" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-mono font-bold tracking-tight text-base">
                    <span className="text-green-500">root</span>
                    <span className="text-foreground">@</span>
                    <span className="text-green-500">camp</span>
                  </span>
                  <span className="text-xs text-muted-foreground truncate">
                    {mod.title || "Module"}
                  </span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Quick Create equivalent */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem className="flex gap-2 w-full">
                <SidebarMenuButton
                  onClick={addTopic}
                  className="bg-secondary/50 font-medium justify-center border border-border/50 flex-1"
                >
                  <Plus className="mr-2 size-4" />
                  <span>New Topic</span>
                </SidebarMenuButton>
                <SidebarMenuButton
                  onClick={handleSaveToDatabase}
                  disabled={saving}
                  className="bg-secondary/50 font-medium justify-center border border-border/50 w-auto px-3 shrink-0"
                  tooltip="Save Changes"
                >
                  {saving ? <Loader2 className="animate-spin size-4" /> : <Save className="size-4" />}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Main Navigation: Topics */}
        <SidebarGroup>
          <SidebarGroupLabel>Topics</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {(mod.topics || []).map((topic, index) => {
                const isDirty = dirtyTopics.has(index);
                const isActive = activeTab === index;
                return (
                  <SidebarMenuItem key={topic.id || index}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => setActiveTab(index)}
                      tooltip={topic.title || `Topic ${index + 1}`}
                      className="bg-transparent"
                    >
                      <BookOpen className="text-muted-foreground" />
                      <span>{topic.title || `Topic ${index + 1}`}</span>
                      {isDirty && <span className="ml-auto w-2 h-2 rounded-full bg-destructive inline-block" />}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isTopicTab && setMod && updateTopic && deleteTopic && currentTopic && (
          <SidebarGroup className="p-0 border-t border-border/50">
            <SidebarGroupContent>
              <Accordion type="single" collapsible defaultValue="topic-settings" className="w-full">
                <TopicSettingsPanel
                  topic={currentTopic}
                  topicIndex={currentTopicIndex as number}
                  updateTopic={updateTopic}
                  deleteTopic={deleteTopic}
                />
              </Accordion>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <div className="mt-auto flex flex-col gap-4">
          {/* Settings Navigation */}
          {(isTopicTab || isTaskTab) && (
            <SidebarGroup className="p-0">
              <SidebarGroupContent>
                <Accordion
                  type="multiple"
                  defaultValue={["module-config"]}
                  className="w-full border-t border-border/50"
                >
                  {isTopicTab && setMod && updateTopic && deleteTopic && (
                    <ModuleConfigPanel mod={mod} setMod={setMod} exportData={exportData} isExporting={isExporting} />
                  )}
                </Accordion>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
