/**
 * @file ModuleConfiguration.tsx
 * @description Sub-component for ModuleEditor. Handles the global metadata
 * and configuration settings (title, slug, difficulty, type, tags, etc.) for a module.
 */

import { Globe, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ModuleData } from '@/lib/types';

interface ModuleConfigurationProps {
  mod: ModuleData;
  setMod: (mod: ModuleData) => void;
}

export function ModuleConfiguration({ mod, setMod }: ModuleConfigurationProps) {
  return (
    <Card className="bg-card border-border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
        <CardTitle className="text-lg font-medium text-foreground">Module Configuration</CardTitle>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Visibility:</span>
          <Button
            onClick={() => setMod({ ...mod, is_published: !mod.is_published })}
            variant="outline"
            size="sm"
            className={`h-8 transition-colors ${mod.is_published ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20' : 'text-muted-foreground bg-muted hover:bg-muted/80'}`}
          >
            {mod.is_published ? <><Globe className="w-3.5 h-3.5 mr-2" /> Published</> : <><Lock className="w-3.5 h-3.5 mr-2" /> Draft</>}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-6 pt-6">
        <div className="col-span-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Module Title</label>
          <Input
            value={mod.title}
            onChange={(e) => setMod({ ...mod, title: e.target.value })}
            className="bg-background border-border font-medium text-lg"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">URL Slug</label>
          <Input
            value={mod.slug}
            onChange={(e) => setMod({ ...mod, slug: e.target.value })}
            className="bg-background border-border font-mono text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Category</label>
          <Input
            value={mod.category || ""}
            onChange={(e) => setMod({ ...mod, category: e.target.value })}
            placeholder="e.g., File System"
            className="bg-background border-border"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Difficulty</label>
          <Select value={mod.difficulty || "Easy"} onValueChange={(value) => setMod({ ...mod, difficulty: value as "Easy" | "Medium" | "Hard" })}>
            <SelectTrigger className="bg-background border-border">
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
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Type</label>
          <Select value={mod.type || "GUIDED"} onValueChange={(value) => setMod({ ...mod, type: value as "GUIDED" | "CHALLENGE" })}>
            <SelectTrigger className="bg-background border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GUIDED">Guided</SelectItem>
              <SelectItem value="CHALLENGE">Challenge</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 block">Tags</label>
          <div className="space-y-3">
            <Input
              placeholder="Type tag and press Enter..."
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
              className="bg-background border-border"
            />
            <div className="flex flex-wrap gap-2">
              {(mod.tags || []).map((tag, idx) => (
                <div key={idx} className="bg-muted text-muted-foreground border border-border px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-2">
                  {tag}
                  <button
                    onClick={() => setMod({ ...mod, tags: mod.tags?.filter((_, i) => i !== idx) || [] })}
                    className="hover:text-foreground transition-colors"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}