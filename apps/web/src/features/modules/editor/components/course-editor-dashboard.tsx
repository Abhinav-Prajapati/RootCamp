/**
 * @file course-editor-dashboard.tsx
 * @description Pure view layer for the course editor dashboard.
 * All logic is delegated to useCourseEditorDashboard hook.
 */

import { Globe, LayoutTemplate, Loader2, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MagicCard } from "@/components/ui/magic-card";
import { cn } from "@/lib/utils";

import { useCourseEditorDashboard } from '../hooks/useCourseEditorDashboard';
import { ModuleEditor } from './module-editor';

export const CourseEditorDashboard = () => {
  const {
    editingModule,
    modules,
    loading,
    handleCreateModule,
    confirmDeleteModule,
    startEditing,
    handleSave,
    handleCancelEdit,
  } = useCourseEditorDashboard();

  const [moduleToDelete, setModuleToDelete] = useState<{ id: string, title: string } | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  useEffect(() => {
    if (editingModule) {
      document.title = `Editing: ${editingModule.title} | RootCamp`;
    } else {
      document.title = "Module Editor | RootCamp";
    }
    return () => {
      document.title = "RootCamp";
    };
  }, [editingModule?.title]);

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
    <div className="max-w-8xl mx-auto space-y-8 w-full flex-1">
      {/* Header Area */}
      <div className="flex items-center justify-between border-b border-border/30 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Module Editor
          </h1>
          <p className="text-sm font-normal text-muted-foreground mt-1">
            Create and manage RootCamp curriculum
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleCreateModule}>
            <Plus className="w-4 h-4 mr-2" /> Create Module
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center py-32 gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
          <p className="text-sm font-medium text-muted-foreground">Loading Curriculum...</p>
        </div>
      ) : (
        <div className="space-y-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((mod) => (
              <MagicCard
                key={mod.id}
                className={cn(
                  "h-full rounded-xl cursor-pointer",
                  "transition-all duration-300 hover:-translate-y-1"
                )}
                gradientColor="rgba(255,255,255,0.03)"
                gradientOpacity={0.8}
              >
                <div className="relative flex h-full flex-col p-6 space-y-4">
                  {/* Header Badge */}
                  <div className="flex items-center justify-between">
                    {mod.isPublished ? (
                      <Badge variant="default" className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" /> Published
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" /> Draft
                      </Badge>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-medium text-foreground group-hover:text-foreground/80 transition-colors duration-300 leading-snug">
                    {mod.title}
                  </h3>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-xs text-muted-foreground/70 bg-muted/30 border border-border/40 rounded px-1.5 py-0.5">
                      {mod.slug}
                    </span>
                    <span className="text-xs text-muted-foreground/70 bg-muted/30 border border-border/40 rounded px-1.5 py-0.5 flex items-center gap-1">
                      <LayoutTemplate className="w-3 h-3" /> {(mod.topics || []).length} topics
                    </span>
                  </div>

                  {/* Spacer */}
                  <div className="mt-auto" />

                  {/* Footer Area */}
                  <div className="pt-4 border-t border-border/20 flex gap-3 justify-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      className={cn("px-4")}
                      onClick={() => setModuleToDelete({ id: mod.id, title: mod.title })}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className={cn("px-4")}
                      onClick={() => startEditing(mod)}
                    >
                      <Pencil className="w-4 h-4 mr-2" /> Edit
                    </Button>
                  </div>
                </div>
              </MagicCard>
            ))}
          </div>

          {!loading && modules.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted border border-border">
                <LayoutTemplate className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">No Modules Yet</h3>
              <p className="text-sm font-normal text-muted-foreground">
                No missions have been initialized. Create one to begin.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Dialog open={!!moduleToDelete} onOpenChange={(open) => {
        if (!open) {
          setModuleToDelete(null);
          setDeleteConfirmText("");
        }
      }}>
        <DialogContent className="sm:max-w-[425px] p-6 sm:p-8 bg-black/60 backdrop-blur-xl border border-white/10">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-xl">Delete Module</DialogTitle>
            <DialogDescription className="text-base pt-2 text-zinc-400">
              This action cannot be undone. This will permanently delete the mission 
              <strong className="text-foreground ml-1">{moduleToDelete?.title}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm font-medium">
              Please type <span className="font-mono bg-white/5 px-1.5 py-0.5 rounded text-red-400">{moduleToDelete?.title}</span> to confirm.
            </p>
            <Input 
              value={deleteConfirmText} 
              onChange={(e) => setDeleteConfirmText(e.target.value)} 
              placeholder="Type module name..."
              className="h-10 bg-white/5 border-white/10"
            />
          </div>
          <DialogFooter className="bg-transparent border-t-0 p-0 m-0 grid grid-cols-2 w-full gap-3 mt-4">
            <Button variant="outline" className="w-full bg-transparent border-white/10 hover:bg-white/10" onClick={() => {
              setModuleToDelete(null);
              setDeleteConfirmText("");
            }}>Cancel</Button>
            <Button 
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors"
              disabled={deleteConfirmText !== moduleToDelete?.title}
              onClick={() => {
                if (moduleToDelete) {
                  confirmDeleteModule(moduleToDelete.id);
                  setModuleToDelete(null);
                  setDeleteConfirmText("");
                }
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};