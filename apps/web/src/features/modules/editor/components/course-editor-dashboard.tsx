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
import { ModuleCard } from "../../list/components/module-card";
import { cn } from "@/lib/utils";

import { useCourseEditorDashboard } from '../hooks/useCourseEditorDashboard';
import { ModuleEditor } from './module-editor';

const computeModuleXp = (mod: any) => {
  let totalXp = mod.xpReward || 0;
  if (mod.topics) {
    mod.topics.forEach((topic: any) => {
      totalXp += topic.xpReward || 0;
      if (topic.tasks) {
        topic.tasks.forEach((task: any) => {
          totalXp += task.xp || 0;
        });
      }
    });
  }
  return totalXp;
};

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
              <div key={mod.id} onClick={() => startEditing(mod)}>
                <ModuleCard
                  title={mod.title}
                  type={(mod as any).type || "GUIDED"}
                  tags={((mod as any).tags || []).filter(Boolean)}
                  xp={computeModuleXp(mod)}
                  themeColor={(mod as any).themeColor}
                  imageUrl={(mod as any).imageUrl}
                  creatorName={(mod as any).author?.name}
                  hideProgress
                  headerActions={
                    mod.isPublished ? (
                      <Badge variant="default" className="flex items-center gap-1.5 h-6">
                        <Globe className="w-3 h-3" /> Published
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="flex items-center gap-1.5 h-6">
                        <Lock className="w-3 h-3" /> Draft
                      </Badge>
                    )
                  }
                  footerActions={
                    <>
                      <Button
                        variant="destructive"
                        size="sm"
                        className={cn("px-4")}
                        onClick={(e) => {
                          e.stopPropagation();
                          setModuleToDelete({ id: mod.id, title: mod.title });
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className={cn("px-4 ml-3")}
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditing(mod);
                        }}
                      >
                        <Pencil className="w-4 h-4 mr-2" /> Edit
                      </Button>
                    </>
                  }
                />
              </div>
            ))}
          </div>

          {!loading && modules.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted border border-border">
                <LayoutTemplate className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">No Modules Yet</h3>
              <p className="text-sm font-normal text-muted-foreground">
                Create one to begin.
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