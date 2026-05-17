/**
 * @file ModuleEditor.tsx
 * @description Pure view layer for the comprehensive module editor interface.
 * All logic is delegated to useModuleEditor hook.
 */

import { Save, ArrowLeft, Loader2, Plus, Settings, BookOpen, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import type { ModuleData } from '../../types';

import { ModuleConfiguration } from './module-configuration';
import { TopicEditor } from './topic-editor';
import { useModuleEditor } from '../hooks/useModuleEditor';

interface ModuleEditorProps {
  module: ModuleData;
  onSave: (m: ModuleData) => void;
  onCancel: () => void;
}

export function ModuleEditor({ module: initialModule, onSave, onCancel }: ModuleEditorProps) {
  const {
    mod,
    setMod,
    activeTab,
    setActiveTab,
    addTopic,
    moveTopic,
    saving,
    allModuleTaskIds,
    handleSaveToDatabase,
    removeTask,
    deleteTopic,
    updateTopic,
    updateTask,
    addTaskToTopic,
    moveTask,
  } = useModuleEditor({ initialModule, onSave });

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pb-32 transition-colors duration-300">
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Button variant="accent" onClick={onCancel} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
          </Button>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded border border-border hidden sm:block">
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

      <div className="max-w-7xl mx-auto px-6 mt-8 flex flex-col md:flex-row gap-8">

        {/* LEFT SIDEBAR NAVIGATION */}
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-2 font-orbitron">
          <Button
            variant={activeTab === 'config' ? 'default' : 'secondary'}
            onClick={() => setActiveTab('config')}
            className="justify-start relative"
          >
            <Settings className="w-4 h-4 mr-2 opacity-70" />
            MODULE CONFIG
            {/* Config unsaved indicator */}
            {JSON.stringify({ ...mod, topics: undefined }) !== JSON.stringify({ ...initialModule, topics: undefined }) && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_3px_rgba(0,0,0,0.5)]" title="Unsaved changes" />
            )}
          </Button>

          <div className="my-3 border-b border-primary/20" />
          <div className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] px-3 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-primary/50 rounded-sm" /> TOPICS ({(mod.topics || []).length})
          </div>

          <div className="space-y-1">
            {(mod.topics || []).map((topic, index) => {
              const isDirty = JSON.stringify(topic) !== JSON.stringify(initialModule.topics?.[index]);

              return (
                <div key={topic.id} className="flex items-center group">
                  <Button
                    variant={activeTab === index ? 'default' : 'secondary'}
                    onClick={() => setActiveTab(index)}
                    className="justify-start flex-1 truncate text-left relative pr-6"
                  >
                    <BookOpen className="w-4 h-4 mr-2 shrink-0 opacity-70" />
                    <span className="truncate">{topic.title || `TOPIC ${index + 1}`}</span>

                    {/* Unsaved Indicator White Dot */}
                    {isDirty && (
                      <span
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_3px_rgba(0,0,0,0.5)]"
                        title="Unsaved changes"
                      />
                    )}
                  </Button>

                  <div className="flex-col hidden group-hover:flex mr-1 shrink-0">
                    <button onClick={() => moveTopic(index, 'up')} disabled={index === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 p-0.5">
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button onClick={() => moveTopic(index, 'down')} disabled={index === (mod.topics?.length || 0) - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 p-0.5">
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <Button onClick={addTopic} variant="secondary" className="mt-4 border-dashed">
            <Plus className="w-4 h-4 mr-2" /> ADD TOPIC
          </Button>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 min-w-0">
          {activeTab === 'config' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <ModuleConfiguration mod={mod} setMod={setMod} />
            </div>
          )}

          {typeof activeTab === 'number' && mod.topics && mod.topics[activeTab] && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <TopicEditor
                topic={mod.topics[activeTab]}
                index={activeTab}
                allModuleTaskIds={allModuleTaskIds}
                updateTopic={updateTopic}
                deleteTopic={deleteTopic}
                addTaskToTopic={addTaskToTopic}
                updateTask={updateTask}
                removeTask={removeTask}
                moveTask={moveTask}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}