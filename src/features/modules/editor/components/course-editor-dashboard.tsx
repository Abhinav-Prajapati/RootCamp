/**
 * @file course-editor-dashboard.tsx
 * @description Pure view layer for the course editor dashboard.
 * All logic is delegated to useCourseEditorDashboard hook.
 */

import { Plus, LayoutTemplate, Trash2, Loader2, Globe, Lock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Frame } from "@/components/ui/frame";
import { Badge } from "@/components/ui/badge";
import { twMerge } from "tailwind-merge";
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
    <div className=" max-w-6xl mx-auto space-y-8 w-full flex-1 font-orbitron">
      {/* Header Area */}
      <div className="flex items-center justify-between border-b border-primary/20 pb-6 mb-8 relative">
        <div className="absolute left-0 bottom-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
        <div>
          <h1 className="text-3xl font-bold tracking-widest text-foreground uppercase drop-shadow-md">
            Course Editor
          </h1>
          <p className="text-primary/70 mt-2 text-sm tracking-widest font-mono">
            CREATE AND MANAGE ROOTCAMP CURRICULUM
          </p>
        </div>
        <div className="flex gap-4">
          <Button onClick={handleCreateModule}>
            <Plus className="w-4 h-4 mr-2" /> NEW MISSION
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-32 gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary drop-shadow-primary" />
          <p className="text-primary/70 font-mono tracking-widest text-sm uppercase">Loading Curriculum...</p>
        </div>
      ) : (
        <div className="space-y-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((mod) => (
              <div key={mod.id} className="font-orbitron group relative flex h-full min-h-70 w-full flex-col transition-all duration-300 hover:-translate-y-1">

                {/* BACKGROUND COSMIC FRAME */}
                <div
                  className={twMerge([
                    "absolute inset-0 z-0 size-full transition-all duration-500",
                    "group-hover:drop-shadow-[0_0_20px_rgba(var(--color-primary),0.15)]",
                    "[--color-frame-1-stroke:var(--color-primary)]/50",
                    "group-hover:[--color-frame-1-stroke:var(--color-primary)]/80",
                    "[--color-frame-1-fill:transparent]",
                  ])}
                >
                  <Frame
                    className="w-full h-full"
                    paths={JSON.parse(`[
                      {
                        "show":true,
                        "style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},
                        "path":[
                          ["M","24","0"],
                          ["L","120","0"],
                          ["L","136","16"],
                          ["L","100% - 16","16"],
                          ["L","100%","32"],
                          ["L","100%","100% - 24"],
                          ["L","100% - 24","100%"],
                          ["L","24","100%"],
                          ["L","0","100% - 24"],
                          ["L","0","24"],
                          ["L","24","0"]
                        ]
                      }
                    ]`)}
                  />

                  {/* Decorative HUD accents */}
                  <div className="absolute top-6 right-10 flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                    <div className="h-1 w-4 bg-primary/60 skew-x-[-45deg]" />
                    <div className="h-1 w-1 bg-primary/60 skew-x-[-45deg]" />
                    <div className="h-1 w-1 bg-primary/60 skew-x-[-45deg]" />
                  </div>
                </div>

                {/* FOREGROUND CONTENT */}
                <div className="relative z-10 flex h-full flex-col p-6 pt-8">

                  {/* Header Badge */}
                  <div className="mb-6">
                    {mod.is_published ? (
                      <Badge variant="default" className="flex w-fit items-center gap-1.5 shadow-[0_0_10px_rgba(var(--color-primary),0.2)]">
                        <Globe className="w-3.5 h-3.5" /> PUBLISHED
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="flex w-fit items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" /> DRAFT
                      </Badge>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="mb-5 text-xl font-orbitron font-medium tracking-wide text-white group-hover:text-primary transition-colors duration-300 drop-shadow-md">
                    {mod.title}
                  </h3>

                  {/* Tags */}
                  <div className="mb-auto flex flex-wrap gap-3">
                    <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                      {mod.slug}
                    </Badge>
                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1 text-primary/80">
                      <LayoutTemplate className="w-3 h-3" /> {(mod.topics || []).length} TOPICS
                    </Badge>
                  </div>

                  {/* Bottom Section Divider */}
                  <div className="my-5 h-px w-full bg-linear-to-r from-primary/10 via-primary/30 to-primary/10 relative">
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-0.5 bg-primary/50" />
                  </div>

                  {/* Footer Area */}
                  <div className="flex items-end justify-between">
                    <div className="flex flex-col gap-2">
                      <span className="text-[10px] font-orbitron tracking-[0.3em] text-foreground/60 uppercase">
                        ACTIONS
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="destructive"
                        className="h-8 px-3"
                        onClick={() => handleDeleteModule(mod.id, mod.title)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="secondary"
                        className="h-8"
                        onClick={() => startEditing(mod)}
                      >
                        Edit Mission
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {!loading && modules.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/5 border border-primary/20 shadow-[0_0_20px_rgba(var(--color-primary),0.1)]">
                <LayoutTemplate className="h-8 w-8 text-primary/50" />
              </div>
              <h3 className="mb-2 text-xl font-bold tracking-widest text-primary uppercase">System Empty</h3>
              <p className="text-sm font-mono text-foreground/50">
                No missions have been initialized. Create one to begin.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};