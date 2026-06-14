import * as React from "react"
import { Globe, Lock, Plus, Trash2, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import type { Topic, ModuleData } from "../../types"

interface EditorSidebarRightProps extends React.ComponentProps<typeof Sidebar> {
  topic?: Topic;
  topicIndex?: number;
  updateTopic?: (index: number, field: keyof Topic, value: any) => void;
  deleteTopic?: (index: number) => void;
  addTaskToTopic?: (topicIndex: number) => void;
  mod: ModuleData;
  setMod: (mod: ModuleData) => void;
}

export function EditorSidebarRight({
  topic,
  topicIndex,
  updateTopic,
  deleteTopic,
  addTaskToTopic,
  mod,
  setMod,
  ...props
}: EditorSidebarRightProps) {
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
        <Accordion type="multiple" defaultValue={["puck-components", "puck-fields", "module-config", "topic-settings"]} className="w-full">
          {/* Puck Components Accordion */}
          <AccordionItem value="puck-components" className="border-b border-sidebar-border">
            <AccordionTrigger className="px-4 py-3 hover:no-underline text-sm font-semibold">
              Components
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
               <div id="puck-components-target" className="min-h-[100px]" />
            </AccordionContent>
          </AccordionItem>

          {/* Puck Settings Accordion */}
          <AccordionItem value="puck-fields" className="border-b border-sidebar-border">
            <AccordionTrigger className="px-4 py-3 hover:no-underline text-sm font-semibold">
              Component Settings
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-0">
               <div id="puck-fields-target" className="min-h-[100px]" />
            </AccordionContent>
          </AccordionItem>
          {/* Module Config Accordion */}
          <AccordionItem value="module-config" className="border-b border-sidebar-border">
            <AccordionTrigger className="px-4 py-3 hover:no-underline text-sm font-semibold">
              Module Config
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 flex flex-col gap-5">
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Visibility</span>
                <Button
                  size="sm"
                  onClick={() => setMod({ ...mod, is_published: !mod.is_published })}
                  variant={mod.is_published ? "default" : "secondary"}
                >
                  {mod.is_published ? <><Globe className="w-3.5 h-3.5 mr-2" /> Published</> : <><Lock className="w-3.5 h-3.5 mr-2" /> Draft</>}
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mod-title" className="text-xs font-semibold text-muted-foreground">Mission Title</Label>
                <Input
                  id="mod-title"
                  value={mod.title}
                  onChange={(e) => setMod({ ...mod, title: e.target.value })}
                  className="h-8 text-xs font-medium text-muted-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mod-slug" className="text-xs font-semibold text-muted-foreground">URL Slug</Label>
                <Input
                  id="mod-slug"
                  value={mod.slug}
                  onChange={(e) => setMod({ ...mod, slug: e.target.value })}
                  className="h-8 font-mono text-xs text-muted-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mod-category" className="text-xs font-semibold text-muted-foreground">Category</Label>
                <Input
                  id="mod-category"
                  value={mod.category || ""}
                  onChange={(e) => setMod({ ...mod, category: e.target.value })}
                  placeholder="e.g., File System"
                  className="h-8 text-xs font-medium text-muted-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">Difficulty</Label>
                  <Select value={mod.difficulty || "Easy"} onValueChange={(value) => setMod({ ...mod, difficulty: value })}>
                    <SelectTrigger className="h-8 text-xs font-medium text-muted-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">Type</Label>
                  <Select value={mod.type || "GUIDED"} onValueChange={(value) => setMod({ ...mod, type: value })}>
                    <SelectTrigger className="h-8 text-xs font-medium text-muted-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GUIDED">Guided</SelectItem>
                      <SelectItem value="CHALLENGE">Challenge</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mod-tags" className="text-xs font-semibold text-muted-foreground">Tags</Label>
                <Input
                  id="mod-tags"
                  className="h-8 text-xs font-medium text-muted-foreground"
                  placeholder="Type tag and press enter..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const input = e.currentTarget;
                      const value = input.value.trim();
                      if (value) {
                        setMod({ ...mod, tags: [...(mod.tags || []), value] });
                        input.value = '';
                      }
                    }
                  }}
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {(mod.tags || []).map((tag, idx) => (
                    <div key={idx} className="bg-secondary text-secondary-foreground px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5">
                      {tag}
                      <button
                        type="button"
                        onClick={() => setMod({ ...mod, tags: mod.tags?.filter((_, i) => i !== idx) || [] })}
                        className="hover:text-destructive transition-colors ml-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* Topic Settings Accordion */}
          <AccordionItem value="topic-settings" className="border-b border-sidebar-border">
            <AccordionTrigger className="px-4 py-3 hover:no-underline text-sm font-semibold">
              Topic Settings
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 flex flex-col gap-6">
              {topic && typeof topicIndex === 'number' ? (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="topic-name" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Title</Label>
                    <Input
                      id="topic-name"
                      value={topic.title || ""}
                      onChange={(e) => updateTopic?.(topicIndex, 'title', e.target.value)}
                      placeholder="Topic Title"
                      className="h-8 text-xs font-medium text-muted-foreground flex-1"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="terminal-default"
                      checked={topic.add_terminal_by_default ?? false}
                      onCheckedChange={(checked) => updateTopic?.(topicIndex, 'add_terminal_by_default', checked === true)}
                    />
                    <Label htmlFor="terminal-default" className="text-xs font-semibold text-muted-foreground cursor-pointer">
                      Default terminal
                    </Label>
                  </div>

                  <div className="pt-2">
                    <Button 
                      variant="destructive" 
                      className="w-full text-xs"
                      onClick={() => deleteTopic?.(topicIndex)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2" />
                      Delete Topic
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-muted-foreground text-sm text-center py-4">
                  Select a topic to edit its settings.
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </SidebarContent>
    </Sidebar>
  )
}
