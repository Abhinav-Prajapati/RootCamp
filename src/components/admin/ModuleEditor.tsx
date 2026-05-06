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
import { saveModuleFull, deleteTopic as apiDeleteTopic } from '@/lib/api';

interface ModuleEditorProps {
  module: ModuleData;
  onSave: (m: ModuleData) => void;
  onCancel: () => void;
}

export function ModuleEditor({ module: initialModule, onSave, onCancel }: ModuleEditorProps) {
  const [mod, setMod] = useState<ModuleData>(initialModule);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  // Track preview state for each topic ID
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
      tasks: [{
        id: `task_${Date.now()}`,
        topic_id: `topic_${Date.now()}`, // Temporary link until saved
        title: "Task Title",
        description: "",
        verify_command: "echo '@@GRADER@@{\"id\":\"task_id\",\"status\":\"passed\"}'\n",
        setup_script: null,
        cleanup_script: null,
        has_setup: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }]
    };
    setMod({ ...mod, topics: [...(mod.topics || []), newTopic] });
  };

  const updateTopic = (index: number, field: keyof Topic, value: any) => {
    const newTopics = [...(mod.topics || [])];
    newTopics[index] = { ...newTopics[index], [field]: value };
    setMod({ ...mod, topics: newTopics });
  };

  const updateTask = (topicIndex: number, field: keyof Task, value: string) => {
    const newTopics = [...(mod.topics || [])];
    if (!newTopics[topicIndex].tasks) return;
    
    newTopics[topicIndex].tasks![0] = { ...newTopics[topicIndex].tasks![0], [field]: value };
    
    // Ensure task ID stays synced with the grading JSON payload
    if (field === 'id') {
      newTopics[topicIndex].tasks![0].verify_command = newTopics[topicIndex].tasks![0].verify_command.replace(/\"id\":\"[^\"]+\"/, `\"id\":\"${value}\"`);
    }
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
      // Delete from DB immediately if it exists
      if (!topicToDelete.id.startsWith('topic_')) { 
         try {
           await apiDeleteTopic(topicToDelete.id);
         } catch(e) {
           console.error(e);
           alert("Failed to delete topic from DB.");
           return;
         }
      }
      const newTopics = mod.topics.filter((_, i) => i !== index);
      setMod({ ...mod, topics: newTopics });
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white p-8 font-sans pb-32">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header Actions */}
        <div className="flex items-center justify-between sticky top-0 z-50 bg-[#030712]/90 backdrop-blur pb-4 pt-4 border-b border-blue-500/20">
          <Button variant="ghost" onClick={onCancel} className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 font-mono">ID: {mod.id}</span>
            <Button 
              onClick={handleSaveToDatabase} 
              disabled={saving}
              className="bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.4)]"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} 
              {saving ? 'Saving...' : 'Save & Close'}
            </Button>
          </div>
        </div>

        {/* Global Module Settings */}
        <Card className="bg-[#0a0f1c] border-blue-500/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl text-blue-400">Module Configuration</CardTitle>
            
            {/* Published Toggle */}
            <div className="flex items-center gap-3">
               <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Status:</span>
               <Button 
                 onClick={() => setMod({...mod, is_published: !mod.is_published})}
                 variant="neonOutline"
                 className={`h-8 ${mod.is_published ? 'border-green-500/50 text-green-400 bg-green-500/10' : 'border-gray-500/50 text-gray-400 bg-gray-900'}`}
               >
                 {mod.is_published ? <><Globe className="w-4 h-4 mr-2" /> Published</> : <><Lock className="w-4 h-4 mr-2" /> Draft</>}
               </Button>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Module Title</label>
              <Input
                value={mod.title}
                onChange={(e) => setMod({ ...mod, title: e.target.value })}
                className="bg-gray-900 border-blue-500/20 text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">URL Slug</label>
              <Input
                value={mod.slug}
                onChange={(e) => setMod({ ...mod, slug: e.target.value })}
                className="bg-gray-900 border-blue-500/20 text-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Difficulty</label>
              <Select value={mod.difficulty || "Easy"} onValueChange={(value) => setMod({ ...mod, difficulty: value as "Easy" | "Medium" | "Hard" })}>
                <SelectTrigger className="bg-gray-900 border-blue-500/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0f1c] border-blue-500/20">
                  <SelectItem value="Easy" className="text-white">Easy</SelectItem>
                  <SelectItem value="Medium" className="text-white">Medium</SelectItem>
                  <SelectItem value="Hard" className="text-white">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Type</label>
              <Select value={mod.type || "GUIDED"} onValueChange={(value) => setMod({ ...mod, type: value as "GUIDED" | "CHALLENGE" })}>
                <SelectTrigger className="bg-gray-900 border-blue-500/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0f1c] border-blue-500/20">
                  <SelectItem value="GUIDED" className="text-white">Guided</SelectItem>
                  <SelectItem value="CHALLENGE" className="text-white">Challenge</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Category</label>
              <Input
                value={mod.category || ""}
                onChange={(e) => setMod({ ...mod, category: e.target.value })}
                placeholder="e.g., Linux, Networking"
                className="bg-gray-900 border-blue-500/20 text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">XP Reward</label>
              <Input
                type="number"
                value={mod.xp_reward || 0}
                onChange={(e) => setMod({ ...mod, xp_reward: parseInt(e.target.value) || 0 })}
                className="bg-gray-900 border-blue-500/20 text-white"
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Tags</label>
              <div className="space-y-2">
                <Input
                  id="tagInput"
                  placeholder="Enter tag and press Add..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const input = e.currentTarget;
                      const value = input.value.trim();
                      if (value) {
                        setMod({
                          ...mod,
                          tags: [...(mod.tags || []), value]
                        });
                        input.value = '';
                      }
                    }
                  }}
                  className="bg-gray-900 border-blue-500/20 text-white"
                />
                <div className="flex flex-wrap gap-2">
                  {(mod.tags || []).map((tag, idx) => (
                    <div key={idx} className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded text-sm flex items-center gap-2">
                      {tag}
                      <button
                        onClick={() => setMod({
                          ...mod,
                          tags: mod.tags?.filter((_, i) => i !== idx) || []
                        })}
                        className="hover:text-blue-200"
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
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-100 flex items-center gap-2">
              <FileJson className="w-6 h-6 text-blue-400" /> Topics & Tasks
            </h2>
            <Button onClick={addTopic} variant="neonOutline" className="border-blue-500/50 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20">
              <Plus className="w-4 h-4 mr-2" /> Add Topic
            </Button>
          </div>

          {(mod.topics || []).map((topic, index) => {
            const task = topic.tasks?.[0]; // Assume 1 task for UI simplicity right now
            
            return (
            <Card key={topic.id} className="bg-[#0a0f1c] border-gray-800 relative overflow-visible">

              {/* Order Controls */}
              <div className="absolute -left-12 top-1/2 -translate-y-1/2 flex flex-col gap-2">
                <Button variant="ghost" size="icon" onClick={() => moveTopic(index, 'up')} disabled={index === 0} className="h-8 w-8 text-gray-500 hover:text-white disabled:opacity-30">
                  <ChevronUp className="w-5 h-5" />
                </Button>
                <div className="h-8 w-8 flex items-center justify-center font-mono text-gray-500">{index + 1}</div>
                <Button variant="ghost" size="icon" onClick={() => moveTopic(index, 'down')} disabled={index === (mod.topics?.length || 0) - 1} className="h-8 w-8 text-gray-500 hover:text-white disabled:opacity-30">
                  <ChevronDown className="w-5 h-5" />
                </Button>
              </div>

              <CardContent className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="w-full mr-4">
                    <label className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 block">Topic Title</label>
                    <Input
                      value={topic.title}
                      onChange={(e) => updateTopic(index, 'title', e.target.value)}
                      className="bg-gray-900 border-gray-800 text-white text-lg font-bold"
                    />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteTopic(index)} className="text-red-400 hover:text-red-300 hover:bg-red-900/20 shrink-0 mt-6">
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>

                {/* --- MARKDOWN EDITOR & PREVIEW SECTION --- */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                    <label className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
                      Topic Content
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePreview(topic.id)}
                      className={`h-7 px-3 text-xs font-medium rounded-md transition-colors ${previewModes[topic.id]
                        ? 'bg-blue-500/20 text-blue-300 hover:bg-blue-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        }`}
                    >
                      {previewModes[topic.id] ? (
                        <><Edit2 className="w-3 h-3 mr-2" /> Return to Edit</>
                      ) : (
                        <><Eye className="w-3 h-3 mr-2" /> Preview Markdown</>
                      )}
                    </Button>
                  </div>

                  {previewModes[topic.id] ? (
                    /* PREVIEW MODE */
                    <div className="bg-[#050811] border border-gray-800 rounded-md p-6 min-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500/40 scrollbar-track-transparent hover:scrollbar-thumb-blue-500/60">
                      <div className="text-gray-300 space-y-3">
                        <MarkdownRenderer content={topic.content || '*No content yet...*'} />
                      </div>
                    </div>
                  ) : (
                    /* EDIT MODE */
                    <Textarea
                      value={topic.content}
                      onChange={(e) => updateTopic(index, 'content', e.target.value)}
                      className="bg-[#050811] border-gray-800 text-gray-300 min-h-64 font-mono text-sm leading-relaxed focus-visible:ring-blue-500/50 resize-y"
                      placeholder="Write explanation, lists, and ```bash code snippets here..."
                    />
                  )}
                </div>
                {/* ------------------------------------------- */}

                {/* Nested Task Box */}
                {task && (
                  <div className="p-4 rounded-lg bg-blue-900/5 border border-blue-500/20 space-y-4">
                    <h3 className="text-sm font-bold text-blue-400 flex items-center gap-2">
                      <Terminal className="w-4 h-4" /> Interactive Task Setting
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Task ID (No Spaces)</label>
                        <Input
                          value={task.id}
                          onChange={(e) => updateTask(index, 'id', e.target.value)}
                          className="bg-black border-blue-500/20 text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Task UI Title</label>
                        <Input
                          value={task.title}
                          onChange={(e) => updateTask(index, 'title', e.target.value)}
                          className="bg-gray-900 border-blue-500/20 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Task Instructions for User</label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Markdown Supported</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const newModes = { ...previewModes };
                              const previewKey = `task_desc_${index}`;
                              newModes[previewKey] = !newModes[previewKey];
                              setPreviewModes(newModes);
                            }}
                            className={`h-7 px-3 text-xs font-medium rounded-md transition-colors ${previewModes[`task_desc_${index}`]
                              ? 'bg-blue-500/20 text-blue-300 hover:bg-blue-500/30'
                              : 'text-gray-400 hover:text-white hover:bg-gray-800'
                              }`}
                          >
                            {previewModes[`task_desc_${index}`] ? (
                              <><Edit2 className="w-3 h-3 mr-2" /> Return to Edit</>
                            ) : (
                              <><Eye className="w-3 h-3 mr-2" /> Preview</>
                            )}
                          </Button>
                        </div>

                        {previewModes[`task_desc_${index}`] ? (
                          /* PREVIEW MODE */
                          <div className="bg-[#050811] border border-gray-800 rounded-md p-4 min-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-500/40 scrollbar-track-transparent hover:scrollbar-thumb-blue-500/60">
                            <div className="text-gray-300 space-y-3">
                              <MarkdownRenderer content={task.description || '*No instructions yet...*'} />
                            </div>
                          </div>
                        ) : (
                          /* EDIT MODE */
                          <Textarea
                            value={task.description}
                            onChange={(e) => updateTask(index, 'description', e.target.value)}
                            className="bg-gray-900 border-blue-500/20 text-gray-300 min-h-32"
                            placeholder="Write task instructions with markdown support..."
                          />
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Verify Command (Bash Grader Injection)</label>
                      <Textarea
                        value={task.verify_command}
                        onChange={(e) => updateTask(index, 'verify_command', e.target.value)}
                        className="bg-black border-amber-500/30 text-amber-400 font-mono text-xs min-h-20"
                      />
                      <p className="text-[10px] text-gray-500 mt-2">
                        Ensure your echo statement matches: <code className="text-amber-500">@@GRADER@@&#123;"id":"{task.id}","status":"passed"&#125;</code>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-800">
                      <input
                        type="checkbox"
                        checked={task.has_setup || false}
                        onChange={(e) => updateTask(index, 'has_setup', e.target.checked as any)}
                        className="rounded border-gray-800 bg-black text-blue-500 w-4 h-4 cursor-pointer"
                      />
                      <label className="text-xs font-bold text-gray-400 uppercase cursor-pointer" onClick={() => updateTask(index, 'has_setup', !task.has_setup as any)}>Enable Setup & Cleanup Scripts</label>
                    </div>

                    {task.has_setup && (
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Setup Script (Bash)</label>
                          <Textarea
                            value={task.setup_script || ''}
                            onChange={(e) => updateTask(index, 'setup_script', e.target.value)}
                            className="bg-black border-blue-500/30 text-blue-400 font-mono text-xs min-h-32"
                            placeholder="# Runs automatically before task starts\n# e.g., touch /root/testfile.txt"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Cleanup Script (Bash)</label>
                          <Textarea
                            value={task.cleanup_script || ''}
                            onChange={(e) => updateTask(index, 'cleanup_script', e.target.value)}
                            className="bg-black border-red-500/30 text-red-400 font-mono text-xs min-h-32"
                            placeholder="# Runs when task passes or is skipped\n# e.g., rm -f /root/testfile.txt"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </CardContent>
            </Card>
          )})}
        </div>
      </div>
    </div>
  );
}
