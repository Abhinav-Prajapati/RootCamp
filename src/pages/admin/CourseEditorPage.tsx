import { useState, useEffect } from 'react';
import { Plus, Terminal, LayoutTemplate, Trash2, Loader2, Globe, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ModuleData } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { fetchAllModules, createDraftModule, deleteModule } from '@/lib/api';
import { ModuleEditor } from '@/components/admin/ModuleEditor';

export default function CourseEditorPage() {
  const { user } = useAuth();
  const [modules, setModules] = useState<ModuleData[]>([]);
  const [editingModule, setEditingModule] = useState<ModuleData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadModules = async () => {
    setLoading(true);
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
    loadModules();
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
        onSave={async () => {
          await loadModules(); // Reload to get fresh IDs if new ones were added
          setEditingModule(null);
        }}
        onCancel={() => setEditingModule(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-500/20 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-100 flex items-center gap-3">
              <Terminal className="w-8 h-8 text-blue-400" />
              Course Editor
            </h1>
            <p className="text-gray-400 mt-2 text-sm">Create and manage RootCamp curriculum.</p>
          </div>
          <div className="flex gap-4">
            <Button onClick={handleCreateModule} className="bg-blue-600 hover:bg-blue-500 text-white">
              <Plus className="w-4 h-4 mr-2" /> New Mission
            </Button>
          </div>
        </div>

        {/* Module Grid */}
        {loading ? (
          <div className="flex justify-center py-20 text-blue-400">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((mod) => (
              <Card key={mod.id} className="bg-[#0a0f1c] border-blue-500/20 hover:border-blue-500/50 transition-colors">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl text-gray-100">{mod.title}</CardTitle>
                    {mod.is_published ? (
                      <span title="Published"><Globe className="w-4 h-4 text-green-500 shrink-0" /></span>
                    ) : (
                      <span title="Draft"><Lock className="w-4 h-4 text-gray-600 shrink-0" /></span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-blue-400">{mod.slug}</p>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-400 flex items-center gap-2">
                    <LayoutTemplate className="w-4 h-4" /> {(mod.topics || []).length} Topics
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2 border-t border-blue-500/10 pt-4">
                  <Button variant="default" size="sm" onClick={() => handleDeleteModule(mod.id, mod.title)} className="bg-red-900/20 text-red-400 hover:bg-red-900/40 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button size="sm" onClick={() => setEditingModule(mod)} className="bg-blue-600 hover:bg-blue-500 text-white">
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
