/**
 * @file ModuleConfiguration.tsx
 * @description Sub-component for ModuleEditor. Handles the global metadata
 * and configuration settings (title, slug, difficulty, type, tags, etc.) for a module.
 */

import { Globe, Lock } from 'lucide-react';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MagicCard } from "@/components/ui/magic-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { ModuleData } from '../../types';

interface ModuleConfigurationProps {
  mod: ModuleData;
  setMod: (mod: ModuleData) => void;
}

export function ModuleConfiguration({ mod, setMod }: ModuleConfigurationProps) {
  return (
    <MagicCard
      className="w-full mb-8 rounded-lg shadow-sm"
      gradientColor="rgba(var(--color-primary), 0.15)"
      mode="gradient"
    >
      <Card className="bg-transparent border-none shadow-none rounded-none">
        <CardHeader className="flex flex-row items-center justify-between border-b border-primary/20 pb-4 mb-6">
          <CardTitle className="text-xl font-bold text-foreground">Module Config</CardTitle>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-primary/70 uppercase tracking-widest">VISIBILITY:</span>
            <Button
              onClick={() => setMod({ ...mod, is_published: !mod.is_published })}
              variant={mod.is_published ? "default" : "secondary"}
            >
              {mod.is_published ? <><Globe className="w-3.5 h-3.5 mr-2" /> ONLINE</> : <><Lock className="w-3.5 h-3.5 mr-2" /> OFFLINE</>}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label htmlFor="mod-title" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Mission Title</label>
              <Input
                id="mod-title"
                value={mod.title}
                onChange={(e) => setMod({ ...mod, title: e.target.value })}
                className="font-medium text-lg"
              />
            </div>
            <div>
              <label htmlFor="mod-slug" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">URL Slug</label>
              <Input
                id="mod-slug"
                value={mod.slug}
                onChange={(e) => setMod({ ...mod, slug: e.target.value })}
                className="font-mono text-sm text-muted-foreground"
              />
            </div>
            <div>
              <label htmlFor="mod-category" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Category</label>
              <Input
                id="mod-category"
                value={mod.category || ""}
                onChange={(e) => setMod({ ...mod, category: e.target.value })}
                placeholder="e.g., File System"
              />
            </div>
            <div>
              <div className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Difficulty</div>
              <Select value={mod.difficulty || "Easy"} onValueChange={(value) => setMod({ ...mod, difficulty: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <div className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Type</div>
              <Select value={mod.type || "GUIDED"} onValueChange={(value) => setMod({ ...mod, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GUIDED">Guided</SelectItem>
                  <SelectItem value="CHALLENGE">Challenge</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <label htmlFor="mod-tags" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Tags</label>
              <div className="space-y-3">
                <Input
                  id="mod-tags"
                  placeholder="Type tag and press enter..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const input = e.currentTarget;
                      const value = input.value.trim();
                      if (value) {
                        setMod({ ...mod, tags: [...(mod.tags || []), value] });
                        input.value = '';
                      }
                    }
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  {(mod.tags || []).map((tag, idx) => (
                    <div key={idx} className="bg-secondary text-secondary-foreground px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5">
                      {tag}
                      <button
                        type="button"
                        onClick={() => setMod({ ...mod, tags: mod.tags?.filter((_, i) => i !== idx) || [] })}
                        className="hover:text-destructive transition-colors ml-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </MagicCard>
  );
}