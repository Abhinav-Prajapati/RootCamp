/**
 * @file ModuleEditor.tsx
 * @description Pure view layer for the comprehensive module editor interface.
 * All logic is delegated to useModuleEditor hook.
 */

import { ArrowLeft, BookOpen, ChevronDown, ChevronUp, Download,Loader2, Plus, Save, Settings } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from "@/components/ui/button";

import type { ModuleData } from '../../types';
import { useExportCourseData } from '../hooks/useExportCourseData';
import { useModuleEditor } from '../hooks/useModuleEditor';
import { ModuleConfiguration } from './module-configuration';
import { TopicEditor } from './topic-editor';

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

  const { exportData, isExporting } = useExportCourseData();

  useEffect(() => {
    setActiveTab('config');
  }, [initialModule.id, setActiveTab]);

  return (
    <div className=" text-foreground font-sans pb-32 transition-colors duration-300">
      <div className="w-full px-4 flex flex-col md:flex-row gap-4 items-start relative">

        {/* LEFT SIDEBAR — Navigation + Actions (all buttons consolidated here) */}
        <div className="w-full md:w-52 shrink-0 flex flex-col gap-2 font-orbitron md:sticky md:top-8 md:self-start max-h-[calc(100vh-8rem)] overflow-y-auto pb-4 scrollbar-hide">

          <Button shape="simple" variant="accent" onClick={onCancel} className="text-muted-foreground hover:text-foreground justify-start mb-2">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Courses
          </Button>

          {/* Save button — moved here from the right sidebar */}
          <Button
            shape="simple"
            onClick={handleSaveToDatabase}
            disabled={saving}
            className="w-full shadow-lg mb-2"
          >
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>

          {/* Export JSON Button */}
          <Button
            shape="simple"
            variant="default"
            onClick={() => { void exportData(); }}
            disabled={isExporting}
            className="w-full shadow-lg mb-2"
          >
            {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            {isExporting ? 'Exporting...' : 'Export JSON'}
          </Button>

          <div className="my-2 border-b border-primary/20" />

          <Button
            variant={JSON.stringify({ ...mod, topics: undefined }) !== JSON.stringify({ ...initialModule, topics: undefined }) ? 'success' : (activeTab === 'config' ? 'default' : 'secondary')}
            onClick={() => setActiveTab('config')}
            shape="simple"
            className="justify-start relative"
          >
            <Settings className="w-4 h-4 mr-2 opacity-70" />
            MODULE CONFIG
          </Button>

          <div className="my-3 border-b border-primary/20" />

          <div className="text-[10px] font-bold text-primary/70 uppercase tracking-[0.2em] px-3 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-primary/50 rounded-sm" /> TOPICS ({(mod.topics || []).length})
          </div>

          <div className="space-y-4">
            {(mod.topics || []).map((topic, index) => {
              const isDirty = JSON.stringify(topic) !== JSON.stringify(initialModule.topics?.[index]);

              return (
                <div key={topic.id} className="flex items-center group gap-1 w-full min-w-0">
                  <Button
                    variant={isDirty ? 'destructive' : (activeTab === index ? 'default' : 'secondary')}
                    shape="simple"
                    onClick={() => setActiveTab(index)}
                    className="justify-start flex-1 relative pr-6 mb-0 h-10 flex items-center w-full min-w-0 overflow-hidden [&>span]:w-full [&>span]:justify-start [&>span]:overflow-hidden [&>span]:min-w-0"
                  >
                    <BookOpen className="w-4 h-4 mr-2 shrink-0 flex-none opacity-70" />
                    <span className="truncate block flex-1 text-left">
                      {topic.title || `TOPIC ${index + 1}`}
                    </span>
                  </Button>

                  <div className="flex-col hidden group-hover:flex mr-1 shrink-0">
                    <button type="button" onClick={() => moveTopic(index, 'up')} disabled={index === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 p-0.5">
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button type="button" onClick={() => moveTopic(index, 'down')} disabled={index === (mod.topics?.length || 0) - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 p-0.5">
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <Button onClick={addTopic} shape="simple" variant="secondary" className="mt-4 border-dashed">
            <Plus className="w-4 h-4 mr-2" /> ADD TOPIC
          </Button>
        </div>

        {/* MAIN CONTENT AREA — Takes full remaining width */}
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