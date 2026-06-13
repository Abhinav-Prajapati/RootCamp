/**
 * @file ModuleConfiguration.tsx
 * @description Sub-component for ModuleEditor. Handles the global metadata
 * and configuration settings (title, slug, difficulty, type, tags, etc.) for a module.
 */

import { Globe, Lock } from 'lucide-react';

import { Button } from "@/components/ui/button";
import { Frame } from "@/components/ui/frame";
import { Input } from "@/components/ui/input";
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
    <div className="relative font-orbitron group">
      <div className="absolute inset-0 z-0 size-full transition-all duration-500 [--color-frame-1-stroke:var(--color-primary)]/40 [--color-frame-1-fill:transparent]">
        <Frame className="w-full h-full" paths={JSON.parse(`[{"show":true,"style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","16","0"],["L","100% - 16","0"],["L","100%","16"],["L","100%","100% - 16"],["L","100% - 16","100%"],["L","16","100%"],["L","0","100% - 16"],["L","0","16"],["L","16","0"]]}]`)} />
      </div>

      <div className="relative z-10 flex flex-col p-8">
        <div className="flex flex-row items-center justify-between border-b border-primary/20 pb-4 mb-6 relative">
          <div className="absolute left-0 bottom-0 w-24 h-[1px] bg-primary/60 shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
          <h2 className="text-xl font-bold text-foreground tracking-widest drop-shadow-sm uppercase">Mission Config</h2>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-primary/70 uppercase tracking-widest">VISIBILITY:</span>
            <Button
              shape="simple"
              onClick={() => setMod({ ...mod, is_published: !mod.is_published })}
              variant={mod.is_published ? "success" : "secondary"}
            >
              {mod.is_published ? <><Globe className="w-3.5 h-3.5 mr-2" /> ONLINE</> : <><Lock className="w-3.5 h-3.5 mr-2" /> OFFLINE</>}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-2">
          <div className="col-span-2">
            <label htmlFor="mod-title" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Mission Title</label>
            <Input
              id="mod-title"
              value={mod.title}
              onChange={(e) => setMod({ ...mod, title: e.target.value })}
              className="bg-background/50 border-primary/30 font-medium text-lg rounded-none focus-visible:ring-primary/50 shadow-inner"
            />
          </div>
          <div>
            <label htmlFor="mod-slug" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">URL Slug</label>
            <Input
              id="mod-slug"
              value={mod.slug}
              onChange={(e) => setMod({ ...mod, slug: e.target.value })}
              className="bg-background/50 border-primary/30 font-mono text-sm rounded-none focus-visible:ring-primary/50 text-muted-foreground"
            />
          </div>
          <div>
            <label htmlFor="mod-category" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Category</label>
            <Input
              id="mod-category"
              value={mod.category || ""}
              onChange={(e) => setMod({ ...mod, category: e.target.value })}
              placeholder="e.g., File System"
              className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50"
            />
          </div>
          <div>
            <div className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Difficulty</div>
            <Select value={mod.difficulty || "Easy"} onValueChange={(value) => setMod({ ...mod, difficulty: value })}>
              <SelectTrigger className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50 uppercase tracking-wider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none border-primary/30 font-orbitron uppercase tracking-wider">
                <SelectItem value="Easy">EASY</SelectItem>
                <SelectItem value="Medium">MEDIUM</SelectItem>
                <SelectItem value="Hard">HARD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <div className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Type</div>
            <Select value={mod.type || "GUIDED"} onValueChange={(value) => setMod({ ...mod, type: value })}>
              <SelectTrigger className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50 uppercase tracking-wider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none border-primary/30 font-orbitron uppercase tracking-wider">
                <SelectItem value="GUIDED">GUIDED</SelectItem>
                <SelectItem value="CHALLENGE">CHALLENGE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-2">
            <label htmlFor="mod-tags" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">Tags</label>
            <div className="space-y-3">
              <Input
                id="mod-tags"
                placeholder="TYPE TAG AND PRESS ENTER..."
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
                className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50 uppercase placeholder:text-muted-foreground/50 tracking-wider"
              />
              <div className="flex flex-wrap gap-2">
                {(mod.tags || []).map((tag, idx) => (
                  <div key={idx} className="bg-primary/10 text-primary border border-primary/30 px-3 py-1.5 rounded-none text-xs font-bold tracking-widest flex items-center gap-2 shadow-[0_0_8px_rgba(var(--color-primary),0.1)]">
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
      </div>
    </div>
  );
}