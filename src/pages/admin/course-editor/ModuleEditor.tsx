/**
 * @file ModuleEditor.tsx
 * @description Comprehensive editor interface for a single module. 
 * Allows modifying module metadata, topics, and tasks.
 */

import { useState } from 'react';
import {
  Save, ArrowLeft,
  ChevronUp, ChevronDown, Terminal, FileJson,
  Eye, Edit2, Loader2, Globe, Lock, Trash2, Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ModuleData, Topic, Task } from '@/lib/types';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { useAuth } from '@/hooks/useAuth';
import { saveModuleFull, deleteTopic as apiDeleteTopic, deleteTask as apiDeleteTask } from '@/lib/api';

function createDefaultTask(topicId: string): Task {
  const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    topic_id: topicId,
    title: "New Task",
    description: "",
    verify_command: `echo '@@GRADER@@{"id":"${id}","status":"passed"}'\n`,
    setup_script: null,
    cleanup_script: null,
    has_setup: false,
    order_index: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

interface ModuleEditorProps {
  module: ModuleData;
  onSave: (m: ModuleData) => void;
  onCancel: () => void;
}

export function ModuleEditor({ module: initialModule, onSave, onCancel }: ModuleEditorProps) {
  const [mod, setMod] = useState<ModuleData>(initialModule);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();
  const [previewModes, setPreviewModes] = useState<Record<string, boolean>>({});

  const togglePreview = (topicId: string) => {
    setPreviewModes(prev => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const handleSaveToDatabase = async () => {
    setSaving(true);
    try {
      await saveModuleFull(mod, user?.id);
      onSave(mod);
    } catch (err) {
      console.error("Save failed:", err);
      alert("Failed to save changes. Check console.");
    } finally {
      setSaving(false);
    }
  };

  const addTopic = () => {
    const newTopic: Topic = {
      id: `topic_${Date.now()}`,
      module_id: mod.id,
      title: "New Topic",
      content: "Explain the concept here...\n\n```bash\n# Code example here\n```",
      order_index: (mod.topics || []).length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: null,
      updated_by: null,
      tasks: [createDefaultTask(`topic_${Date.now()}`)]
    };
    setMod({ ...mod, topics: [...(mod.topics || []), newTopic] });
  };

  const updateTopic = (index: number, field: keyof Topic, value: any) => {
    const newTopics = [...(mod.topics || [])];
    newTopics[index] = { ...newTopics[index], [field]: value };
    setMod({ ...mod, topics: newTopics });
  };

  const updateTask = (topicIndex: number, taskIndex: number, field: keyof Task, value: any) => {
    const newTopics = [...(mod.topics || [])];
    if (!newTopics[topicIndex].tasks) return;
    const tasks = [...newTopics[topicIndex].tasks!];
    tasks[taskIndex] = { ...tasks[taskIndex], [field]: value };
    if (field === 'id') {
      tasks[taskIndex].verify_command = tasks[taskIndex].verify_command?.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${value}\"`);
    }
    newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const addTaskToTopic = (topicIndex: number) => {
    const newTopics = [...(mod.topics || [])];
    const topic = newTopics[topicIndex];
    const tasks = [...(topic.tasks || [])];
    tasks.push(createDefaultTask(topic.id));
    newTopics[topicIndex] = { ...topic, tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const removeTask = async (topicIndex: number, taskIndex: number) => {
    const newTopics = [...(mod.topics || [])];
    const tasks = [...(newTopics[topicIndex].tasks || [])];
    const taskToDelete = tasks[taskIndex];
    if (confirm('Delete this task? This cannot be undone.')) {
      try {
        await apiDeleteTask(taskToDelete.id);
      } catch (e) { /* silent catch for unsaved task */ }
      tasks.splice(taskIndex, 1);
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
      setMod({ ...mod, topics: newTopics });
    }
  };

  const moveTask = (topicIndex: number, taskIndex: number, direction: 'up' | 'down') => {
    const newTopics = [...(mod.topics || [])];
    const tasks = [...(newTopics[topicIndex].tasks || [])];
    if (direction === 'up' && taskIndex === 0) return;
    if (direction === 'down' && taskIndex === tasks.length - 1) return;
    const swapIndex = direction === 'up' ? taskIndex - 1 : taskIndex + 1;
    [tasks[taskIndex], tasks[swapIndex]] = [tasks[swapIndex], tasks[taskIndex]];
    newTopics[topicIndex] = { ...newTopics[topicIndex], tasks };
    setMod({ ...mod, topics: newTopics });
  };

  const moveTopic = (index: number, direction: 'up' | 'down') => {
    if (!mod.topics) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === mod.topics.length - 1) return;
    const newTopics = [...mod.topics];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newTopics[index], newTopics[swapIndex]] = [newTopics[swapIndex], newTopics[index]];
    setMod({ ...mod, topics: newTopics });
  };

  const deleteTopic = async (index: number) => {
    if (!mod.topics) return;
    const topicToDelete = mod.topics[index];
    if (confirm("Delete this topic completely? This cannot be undone.")) {
      try {
        await apiDeleteTopic(topicToDelete.id);
      } catch (e) {
        console.error(e);
        alert("Failed to delete topic from DB.");
        return;
      }
      const newTopics = mod.topics.filter((_, i) => i !== index);
      setMod({ ...mod, topics: newTopics });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pb-32 transition-colors duration-300">

      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border shadow-sm">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
          </Button>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded border border-border">
              ID: {mod.id}
            </span>
            <Button
              onClick={handleSaveToDatabase}
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-500 text-white border-transparent"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mt-8 space-y-8">

        {/* Global Settings */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <CardTitle className="text-lg font-medium text-foreground">Module Configuration</CardTitle>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Visibility:</span>
              <Button
                onClick={() => setMod({ ...mod, is_published: !mod.is_published })}
                variant="outline"
                size="sm"
                className={`h-8 transition-colors ${mod.is_published ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20' : 'text-muted-foreground bg-muted hover:bg-muted/80'}`}
              >
                {mod.is_published ? <><Globe className="w-3.5 h-3.5 mr-2" /> Published</> : <><Lock className="w-3.5 h-3.5 mr-2" /> Draft</>}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6 pt-6">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Module Title</label>
              <Input
                value={mod.title}
                onChange={(e) => setMod({ ...mod, title: e.target.value })}
                className="bg-background border-border font-medium text-lg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">URL Slug</label>
              <Input
                value={mod.slug}
                onChange={(e) => setMod({ ...mod, slug: e.target.value })}
                className="bg-background border-border font-mono text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Category</label>
              <Input
                value={mod.category || ""}
                onChange={(e) => setMod({ ...mod, category: e.target.value })}
                placeholder="e.g., File System"
                className="bg-background border-border"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Difficulty</label>
              <Select value={mod.difficulty || "Easy"} onValueChange={(value) => setMod({ ...mod, difficulty: value as "Easy" | "Medium" | "Hard" })}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Type</label>
              <Select value={mod.type || "GUIDED"} onValueChange={(value) => setMod({ ...mod, type: value as "GUIDED" | "CHALLENGE" })}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GUIDED">Guided</SelectItem>
                  <SelectItem value="CHALLENGE">Challenge</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Tags</label>
              <div className="space-y-3">
                <Input
                  placeholder="Type tag and press Enter..."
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
                  className="bg-background border-border"
                />
                <div className="flex flex-wrap gap-2">
                  {(mod.tags || []).map((tag, idx) => (
                    <div key={idx} className="bg-muted text-muted-foreground border border-border px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-2">
                      {tag}
                      <button
                        onClick={() => setMod({ ...mod, tags: mod.tags?.filter((_, i) => i !== idx) || [] })}
                        className="hover:text-foreground transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topics List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <FileJson className="w-5 h-5 text-muted-foreground" /> Syllabus
            </h2>
            <Button onClick={addTopic} variant="outline" size="sm" className="bg-background text-foreground hover:bg-muted">
              <Plus className="w-4 h-4 mr-2" /> Add Topic
            </Button>
          </div>

          {(mod.topics || []).map((topic, index) => (
            <Card key={topic.id} className="bg-card border-border shadow-sm relative overflow-visible group">

              {/* Order Controls (Floating Left) */}
              <div className="absolute -left-12 top-6 flex flex-col gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" onClick={() => moveTopic(index, 'up')} disabled={index === 0} className="h-8 w-8 hover:bg-muted text-muted-foreground">
                  <ChevronUp className="w-4 h-4" />
                </Button>
                <div className="h-8 w-8 flex items-center justify-center font-mono text-xs text-muted-foreground">{index + 1}</div>
                <Button variant="ghost" size="icon" onClick={() => moveTopic(index, 'down')} disabled={index === (mod.topics?.length || 0) - 1} className="h-8 w-8 hover:bg-muted text-muted-foreground">
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </div>

              <CardContent className="p-0">
                {/* Topic Header & Title */}
                <div className="p-6 border-b border-border bg-muted/20">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Topic Title</label>
                      <Input
                        value={topic.title}
                        onChange={(e) => updateTopic(index, 'title', e.target.value)}
                        className="bg-background border-border text-foreground font-medium text-lg h-12"
                      />
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteTopic(index)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 mt-6">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Topic Content / Markdown */}
                <div className="p-6 border-b border-border">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                      Markdown Content
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePreview(topic.id)}
                      className="h-7 text-xs text-muted-foreground hover:text-foreground"
                    >
                      {previewModes[topic.id] ? <><Edit2 className="w-3 h-3 mr-1.5" /> Edit</> : <><Eye className="w-3 h-3 mr-1.5" /> Preview</>}
                    </Button>
                  </div>
                  {previewModes[topic.id] ? (
                    <div className="bg-background border border-border rounded-md p-5 min-h-[200px] overflow-y-auto">
                      <MarkdownRenderer content={topic.content || '*No content provided...*'} />
                    </div>
                  ) : (
                    <Textarea
                      value={topic.content}
                      onChange={(e) => updateTopic(index, 'content', e.target.value)}
                      className="bg-background border-border text-foreground min-h-[200px] font-mono text-sm resize-y"
                      placeholder="Write your guide using Markdown..."
                    />
                  )}
                </div>

                {/* Tasks Container */}
                <div className="p-6 bg-muted/10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-muted-foreground" /> Objectives ({(topic.tasks || []).length})
                    </h3>
                    <Button
                      onClick={() => addTaskToTopic(index)}
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs bg-background"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Task
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {(topic.tasks || []).map((task, tIdx) => (
                      <div key={task.id} className="p-5 rounded-xl bg-background border border-border shadow-sm">

                        <div className="flex items-center justify-between mb-5 pb-3 border-b border-border">
                          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Task {tIdx + 1}</span>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => moveTask(index, tIdx, 'up')} disabled={tIdx === 0} className="h-6 w-6 text-muted-foreground">
                              <ChevronUp className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => moveTask(index, tIdx, 'down')} disabled={tIdx === (topic.tasks || []).length - 1} className="h-6 w-6 text-muted-foreground">
                              <ChevronDown className="w-3 h-3" />
                            </Button>
                            <div className="w-[1px] h-4 bg-border mx-1" />
                            <Button variant="ghost" size="icon" onClick={() => removeTask(index, tIdx)} className="h-6 w-6 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5 mb-5">
                          <div>
                            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">System ID</label>
                            <Input
                              value={task.id}
                              onChange={(e) => updateTask(index, tIdx, 'id', e.target.value)}
                              className="bg-muted/50 border-border font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">UI Label</label>
                            <Input
                              value={task.title}
                              onChange={(e) => updateTask(index, tIdx, 'title', e.target.value)}
                              className="bg-background border-border"
                            />
                          </div>
                        </div>

                        <div className="mb-5">
                          <div className="flex justify-between items-center mb-2">
                            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest block">Instructions (Markdown)</label>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const key = `task_desc_${index}_${tIdx}`;
                                setPreviewModes(prev => ({ ...prev, [key]: !prev[key] }));
                              }}
                              className="h-6 text-[10px] text-muted-foreground"
                            >
                              {previewModes[`task_desc_${index}_${tIdx}`] ? 'Edit' : 'Preview'}
                            </Button>
                          </div>

                          {previewModes[`task_desc_${index}_${tIdx}`] ? (
                            <div className="bg-muted/30 border border-border rounded-md p-4 min-h-[100px] text-sm text-foreground">
                              <MarkdownRenderer content={task.description || '*No instructions...*'} />
                            </div>
                          ) : (
                            <Textarea
                              value={task.description}
                              onChange={(e) => updateTask(index, tIdx, 'description', e.target.value)}
                              className="bg-background border-border min-h-[100px] text-sm"
                            />
                          )}
                        </div>

                        <div className="mb-5">
                          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Validation Command (Bash)</label>
                          <Textarea
                            value={task.verify_command}
                            onChange={(e) => updateTask(index, tIdx, 'verify_command', e.target.value)}
                            className="bg-[#0a0a0a] border-border text-emerald-400 font-mono text-xs min-h-[80px]"
                          />
                          <p className="text-[10px] text-muted-foreground mt-2">
                            Grader injection requires: <code className="text-emerald-500 bg-emerald-500/10 px-1 py-0.5 rounded">@@GRADER@@&#123;"id":"{task.id}","status":"passed"&#125;</code>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-4 border-t border-border">
                          <input
                            type="checkbox"
                            checked={task.has_setup || false}
                            onChange={(e) => updateTask(index, tIdx, 'has_setup', e.target.checked)}
                            className="rounded border-border bg-background text-foreground w-3.5 h-3.5 cursor-pointer accent-emerald-500"
                            id={`setup-check-${task.id}`}
                          />
                          <label htmlFor={`setup-check-${task.id}`} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest cursor-pointer select-none">
                            Require Lifecycle Scripts
                          </label>
                        </div>

                        {task.has_setup && (
                          <div className="grid grid-cols-2 gap-5 mt-4">
                            <div>
                              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Setup Script</label>
                              <Textarea
                                value={task.setup_script || ''}
                                onChange={(e) => updateTask(index, tIdx, 'setup_script', e.target.value)}
                                className="bg-[#0a0a0a] border-border text-muted-foreground font-mono text-xs min-h-[100px]"
                                placeholder="# Runs before validation"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Cleanup Script</label>
                              <Textarea
                                value={task.cleanup_script || ''}
                                onChange={(e) => updateTask(index, tIdx, 'cleanup_script', e.target.value)}
                                className="bg-[#0a0a0a] border-border text-muted-foreground font-mono text-xs min-h-[100px]"
                                placeholder="# Runs on pass"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}