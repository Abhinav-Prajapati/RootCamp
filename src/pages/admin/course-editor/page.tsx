/**
 * @file page.tsx
 * @description Course Editor list page. Displays all created modules and provides
 * entry points to edit or create new modules.
 */

import { useState, useEffect } from 'react';
import { Plus, LayoutTemplate, Trash2, Loader2, Globe, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ModuleData } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { fetchAllModules, createDraftModule, deleteModule } from '@/lib/api';
import { ModuleEditor } from './ModuleEditor';
import { Navbar } from "@/components/navbar";

export default function CourseEditorPage() {
  const { user } = useAuth();
  const [modules, setModules] = useState<ModuleData[]>([]);
  const [editingModule, setEditingModule] = useState<ModuleData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadModules = async (isInitialMount = false) => {
    if (!isInitialMount) {
      setLoading(true);
    }

    try {
      const data = await fetchAllModules();
      setModules(data);
    } catch (err) {
      console.error("Error fetching modules:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadModules(true);
  }, []);

  const handleCreateModule = async () => {
    if (!user) return;
    try {
      const data = await createDraftModule(user.id);
      setModules([data, ...modules]);
      setEditingModule(data);
    } catch (err) {
      console.error("Failed to create module:", err);
    }
  };

  const handleDeleteModule = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to permanently delete the mission "${title}"? This cannot be undone.`)) {
      try {
        await deleteModule(id);
        setModules(modules.filter(m => m.id !== id));
      } catch (err) {
        console.error("Failed to delete module:", err);
        alert("Failed to delete module.");
      }
    }
  };

  if (editingModule) {
    return (
      <ModuleEditor
        module={editingModule}
        onSave={async (updatedMod) => {
          await loadModules();
          setEditingModule(updatedMod);
        }}
        onCancel={() => setEditingModule(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col transition-colors duration-300">
      <Navbar />

      <div className="p-8 max-w-6xl mx-auto space-y-8 w-full flex-1">
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Course Editor
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">Create and manage RootCamp curriculum.</p>
          </div>
          <div className="flex gap-4">
            <Button onClick={handleCreateModule} className="bg-foreground text-background hover:bg-foreground/90">
              <Plus className="w-4 h-4 mr-2" /> New Mission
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
              <Card key={mod.id} className="bg-card border-border hover:border-foreground/20 transition-all shadow-sm">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-medium text-foreground leading-tight">{mod.title}</CardTitle>
                    {mod.is_published ? (
                      <span title="Published" className="bg-emerald-500/10 p-1.5 rounded-md text-emerald-600">
                        <Globe className="w-4 h-4 shrink-0" />
                      </span>
                    ) : (
                      <span title="Draft" className="bg-muted p-1.5 rounded-md text-muted-foreground">
                        <Lock className="w-4 h-4 shrink-0" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-muted-foreground mt-1 truncate">{mod.slug}</p>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground flex items-center gap-2 bg-muted/50 w-fit px-2.5 py-1 rounded-md border border-border">
                    <LayoutTemplate className="w-4 h-4" /> {(mod.topics || []).length} Topics
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" onClick={() => handleDeleteModule(mod.id, mod.title)} className="text-destructive hover:bg-destructive/10 hover:text-destructive border-transparent hover:border-destructive/20">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setEditingModule(mod)}>
                    Edit Mission
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}