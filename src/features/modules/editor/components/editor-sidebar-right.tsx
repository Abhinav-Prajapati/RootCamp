import * as React from "react"
import { Plus, Trash2, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import type { Topic } from "../../types"

interface EditorSidebarRightProps extends React.ComponentProps<typeof Sidebar> {
  topic?: Topic;
  topicIndex?: number;
  updateTopic?: (index: number, field: keyof Topic, value: any) => void;
  deleteTopic?: (index: number) => void;
  addTaskToTopic?: (topicIndex: number) => void;
}

export function EditorSidebarRight({
  topic,
  topicIndex,
  updateTopic,
  deleteTopic,
  addTaskToTopic,
  ...props
}: EditorSidebarRightProps) {
  return (
    <Sidebar
      side="right"
      collapsible="none"
      className="border-l border-sidebar-border sticky top-0 h-svh"
      {...props}
    >
      <SidebarHeader className="border-b border-sidebar-border h-[60px] px-4 flex items-center justify-between flex-row shrink-0">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm">Topic Settings</span>
        </div>
      </SidebarHeader>
      
      {topic && typeof topicIndex === 'number' ? (
        <>
          <SidebarContent className="p-4 flex flex-col gap-6">
            <div className="space-y-2">
              <Label htmlFor="topic-name" className="text-xs text-muted-foreground uppercase tracking-wider">Topic Name</Label>
              <Input
                id="topic-name"
                value={topic.title || ""}
                onChange={(e) => updateTopic?.(topicIndex, 'title', e.target.value)}
                placeholder="Topic Title"
                className="h-9"
              />
            </div>

            <div className="flex items-center space-x-2 bg-muted/30 p-3 rounded-md border border-sidebar-border">
              <Checkbox
                id="terminal-default"
                checked={topic.add_terminal_by_default ?? false}
                onCheckedChange={(checked) => updateTopic?.(topicIndex, 'add_terminal_by_default', checked === true)}
              />
              <div className="space-y-1 leading-none">
                <Label htmlFor="terminal-default" className="text-sm font-medium cursor-pointer">
                  Terminal by Default
                </Label>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Show terminal when this topic is opened.
                </p>
              </div>
            </div>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-sidebar-border flex flex-col gap-2">
            <Button 
              variant="outline" 
              className="w-full justify-start text-muted-foreground"
              onClick={() => addTaskToTopic?.(topicIndex)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
            <Button 
              variant="destructive" 
              className="w-full justify-start"
              onClick={() => deleteTopic?.(topicIndex)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Topic
            </Button>
          </SidebarFooter>
        </>
      ) : (
        <SidebarContent className="p-4 flex items-center justify-center text-muted-foreground text-sm text-center">
          Select a topic to edit its settings.
        </SidebarContent>
      )}
    </Sidebar>
  )
}
