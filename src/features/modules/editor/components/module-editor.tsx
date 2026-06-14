/**
 * @file ModuleEditor.tsx
 * @description Pure view layer for the comprehensive module editor interface.
 * All logic is delegated to useModuleEditor hook.
 */

import { useEffect, useState } from 'react';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import type { ModuleData } from '../../types';
import { useExportCourseData } from '../hooks/useExportCourseData';
import { useModuleEditor } from '../hooks/useModuleEditor';
import { EditorSidebar } from './editor-sidebar';
import { EditorSidebarRight } from './editor-sidebar-right';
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

  const [activeTopicTab, setActiveTopicTab] = useState<string>('topic-content');

  useEffect(() => {
    setActiveTab(0);
  }, [initialModule.id, setActiveTab]);

  useEffect(() => {
    setActiveTopicTab('topic-content');
  }, [activeTab]);

  return (
    <SidebarProvider>
      <div className="text-foreground font-sans transition-colors duration-300 flex w-full h-screen overflow-hidden bg-background">
        <EditorSidebar
          mod={mod}
          initialModule={initialModule}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onCancel={onCancel}
          saving={saving}
          handleSaveToDatabase={handleSaveToDatabase}
          isExporting={isExporting}
          exportData={exportData}
          addTopic={addTopic}
        />

        <main className="flex-1 min-w-0 w-full flex flex-col h-full max-h-screen">
          {typeof activeTab !== 'number' && (
            <>
              <header className="flex h-[60px] shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar px-4">
                <SidebarTrigger className="-ml-1" />
              </header>
              <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center text-muted-foreground">
                Select or create a topic to begin editing.
              </div>
            </>
          )}

          {typeof activeTab === 'number' && mod.topics && mod.topics[activeTab] && (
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
              activeTopicTab={activeTopicTab}
              setActiveTopicTab={setActiveTopicTab}
            />
          )}
        </main>

        <EditorSidebarRight 
          topic={typeof activeTab === 'number' ? mod.topics?.[activeTab] : undefined}
          topicIndex={typeof activeTab === 'number' ? activeTab : undefined}
          updateTopic={updateTopic}
          deleteTopic={deleteTopic}
          addTaskToTopic={addTaskToTopic}
          updateTask={updateTask}
          mod={mod}
          setMod={setMod}
          activeTopicTab={activeTopicTab}
        />
      </div>
    </SidebarProvider>
  );
}