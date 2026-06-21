import { ArrowLeft, BookOpen, Download, Loader2, Plus, Save, Terminal } from "lucide-react";
import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
<<<<<<< HEAD
import type { ModuleData } from "../../types";
=======
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { ModuleData, Topic, Task } from "../../types";
import type { AiDraftTopic } from "./ai-draft-view";
import { ModuleConfigPanel } from "./module-config-panel";
import { TopicSettingsPanel } from "./topic-settings-panel";
import { TaskSettingsPanel } from "./task-settings-panel";
>>>>>>> 431dbd7 (refactor: consolidate editor sidebars and remove tabbed view from MarkdownEditor)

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
  setMod?: (mod: ModuleData) => void;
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
      <SidebarHeader className="border-b border-sidebar-border h-[60px] justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              asChild
            >
              <div>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Terminal className="size-5" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none mr-auto">
                  <span className="font-semibold text-base">Root Camp</span>
                  <span className="text-xs text-muted-foreground truncate max-w-[120px]">
                    {mod.title || "Module"} ({mod.type || "Guided"})
                  </span>
                </div>
                <button
                  onClick={onCancel}
                  className="p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground rounded-md shrink-0 transition-colors"
                  title="Back to Courses"
                >
                  <ArrowLeft className="size-4" />
                </button>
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
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={addTopic}
                  className="bg-secondary/50 font-medium justify-center border border-border/50"
                >
                  <Plus className="mr-2 size-4" />
                  <span>New Topic</span>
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

        {/* Settings Navigation */}
        {(isTopicTab || isTaskTab) && (
          <SidebarGroup>
            <SidebarGroupLabel>Settings</SidebarGroupLabel>
            <SidebarGroupContent>
              <Accordion
                type="multiple"
                defaultValue={["module-config", "topic-settings", "task-settings"]}
                className="w-full px-2"
              >
                {isTopicTab && setMod && updateTopic && deleteTopic && (
                  <>
                    <ModuleConfigPanel mod={mod} setMod={setMod} />
                    <TopicSettingsPanel
                      topic={currentTopic}
                      topicIndex={currentTopicIndex}
                      updateTopic={updateTopic}
                      deleteTopic={deleteTopic}
                    />
                  </>
                )}

                {isTaskTab && activeTask && typeof currentTopicIndex === "number" && updateTask && removeTask && (
                  <TaskSettingsPanel
                    task={activeTask}
                    topicIndex={currentTopicIndex}
                    taskIndex={taskIndex}
                    updateTask={updateTask}
                    removeTask={removeTask}
                  />
                )}
              </Accordion>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Secondary Navigation: Actions */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => { void exportData(); }}
                  disabled={isExporting}
                  tooltip="Download JSON"
                  className="bg-transparent"
                >
                  {isExporting ? <Loader2 className="animate-spin text-muted-foreground" /> : <Download className="text-muted-foreground" />}
                  <span>Download JSON</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleSaveToDatabase}
                  disabled={saving}
                  tooltip="Save Changes"
                  className="bg-transparent"
                >
                  {saving ? <Loader2 className="animate-spin text-muted-foreground" /> : <Save className="text-muted-foreground" />}
                  <span>Save Changes</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  );
}
