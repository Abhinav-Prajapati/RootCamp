/**
 * @file course-editor-dashboard.tsx
 * @description Pure view layer for the course editor dashboard.
 * All logic is delegated to useCourseEditorDashboard hook.
 */

import { Plus, LayoutTemplate, Trash2, Loader2, Globe, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Frame } from "@/components/ui/frame";
import { cn } from "@/lib/utils";
import { ModuleEditor } from './module-editor';
import { useCourseEditorDashboard } from '../hooks/useCourseEditorDashboard';

export const CourseEditorDashboard = () => {
  const {
    editingModule,
    modules,
    loading,
    handleCreateModule,
    handleDeleteModule,
    startEditing,
    handleSave,
    handleCancelEdit,
  } = useCourseEditorDashboard();

  if (editingModule) {
    return (
      <ModuleEditor
        module={editingModule}
        onSave={handleSave}
        onCancel={handleCancelEdit}
      />
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 w-full flex-1 font-orbitron">
      <div className="flex items-center justify-between border-b border-primary/20 pb-6 mb-8 relative">
        <div className="absolute left-0 bottom-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-foreground uppercase drop-shadow-md">Course Editor</h1>
          <p className="text-primary/70 mt-2 text-sm tracking-widest font-mono">CREATE AND MANAGE ROOTCAMP CURRICULUM</p>
        </div>
        <div className="flex gap-4">
          <Button onClick={handleCreateModule}>
            <Plus className="w-4 h-4 mr-2" /> NEW MISSION
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => (
            <div key={mod.id} className="relative group flex flex-col min-h-64 transition-transform duration-300 hover:-translate-y-1">
              <div className="absolute inset-0 z-0 size-full transition-all duration-500 group-hover:drop-shadow-[0_0_20px_rgba(var(--color-primary),0.15)] [--color-frame-1-stroke:var(--color-primary)]/40 group-hover:[--color-frame-1-stroke:var(--color-primary)]/80 [--color-frame-1-fill:transparent]">
                <Frame className="w-full h-full" paths={JSON.parse(`[{"show":true,"style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","16","0"],["L","100% - 16","0"],["L","100%","16"],["L","100%","100% - 16"],["L","100% - 16","100%"],["L","16","100%"],["L","0","100% - 16"],["L","0","16"],["L","16","0"]]}]`)} />
                <div className="absolute top-4 right-6 flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                  <div className="h-1 w-3 bg-primary/60 skew-x-[-45deg]" />
                  <div className="h-1 w-1 bg-primary/60 skew-x-[-45deg]" />
                </div>
              </div>

              <div className="relative z-10 flex flex-col h-full p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-lg font-bold tracking-wide text-foreground group-hover:text-primary transition-colors drop-shadow-sm">{mod.title}</h2>
                  {mod.is_published ? (
                    <span title="Published" className="bg-emerald-500/10 p-1.5 rounded text-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                      <Globe className="w-4 h-4 shrink-0" />
                    </span>
                  ) : (
                    <span title="Draft" className="bg-muted/50 p-1.5 rounded text-muted-foreground">
                      <Lock className="w-4 h-4 shrink-0" />
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-muted-foreground/80 mb-4 truncate bg-background/50 p-1.5 rounded border border-border/50">{mod.slug}</p>

                <div className="text-xs text-primary/80 font-mono flex items-center gap-2 bg-primary/10 w-fit px-3 py-1.5 rounded border border-primary/20 shadow-[0_0_8px_rgba(var(--color-primary),0.1)]">
                  <LayoutTemplate className="w-3 h-3" /> {(mod.topics || []).length} TOPICS
                </div>

                <div className="mt-auto pt-6 flex justify-end gap-3">
                  <Button variant="destructive" onClick={() => handleDeleteModule(mod.id, mod.title)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button variant="secondary" onClick={() => startEditing(mod)}>
                    Edit Mission
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};