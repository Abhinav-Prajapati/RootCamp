import { Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ModuleData } from "../../types";

interface ModuleConfigPanelProps {
  mod: ModuleData;
  setMod: (mod: ModuleData) => void;
}

export function ModuleConfigPanel({ mod, setMod }: ModuleConfigPanelProps) {
  return (
    <AccordionItem value="module-config" className="border-none">
      <AccordionTrigger className="px-4 py-3 pt-6 hover:no-underline text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        Module Config
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground">
            Visibility
          </span>
          <Button
            size="sm"
            onClick={() =>
              setMod({ ...mod, isPublished: !mod.isPublished })
            }
            variant={mod.isPublished ? "default" : "secondary"}
          >
            {mod.isPublished ? (
              <>
                <Globe className="w-3.5 h-3.5 mr-2" /> Published
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 mr-2" /> Draft
              </>
            )}
          </Button>
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="mod-title"
            className="text-xs font-semibold text-muted-foreground"
          >
            Mission Title
          </Label>
          <Input
            id="mod-title"
            value={mod.title}
            onChange={(e) => {
              const newTitle = e.target.value;
              const newSlug = newTitle.toLowerCase().replace(/\s+/g, '-');
              setMod({ ...mod, title: newTitle, slug: newSlug });
            }}
            className="h-8 text-xs font-medium text-muted-foreground"
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="mod-slug"
            className="text-xs font-semibold text-muted-foreground"
          >
            URL Slug
          </Label>
          <Input
            id="mod-slug"
            value={mod.slug}
            onChange={(e) => setMod({ ...mod, slug: e.target.value })}
            className="h-8 font-mono text-xs text-muted-foreground"
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="mod-category"
            className="text-xs font-semibold text-muted-foreground"
          >
            Category
          </Label>
          <Input
            id="mod-category"
            value={mod.category || ""}
            onChange={(e) => setMod({ ...mod, category: e.target.value })}
            placeholder="e.g., File System"
            className="h-8 text-xs font-medium text-muted-foreground"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground">
              Difficulty
            </Label>
            <Select
              value={mod.difficulty || "Easy"}
              onValueChange={(value) => setMod({ ...mod, difficulty: value })}
            >
              <SelectTrigger className="h-8 text-xs font-medium text-muted-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Easy">Easy</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground">
              Type
            </Label>
            <Select
              value={mod.type || "GUIDED"}
              onValueChange={(value) => setMod({ ...mod, type: value })}
            >
              <SelectTrigger className="h-8 text-xs font-medium text-muted-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GUIDED">Guided</SelectItem>
                <SelectItem value="CHALLENGE">Challenge</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="mod-tags"
            className="text-xs font-semibold text-muted-foreground"
          >
            Tags
          </Label>
          <Input
            id="mod-tags"
            className="h-8 text-xs font-medium text-muted-foreground"
            placeholder="Type tag and press enter..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const input = e.currentTarget;
                const value = input.value.trim();
                if (value) {
                  setMod({
                    ...mod,
                    tags: [...(mod.tags || []), value],
                  });
                  input.value = "";
                }
              }
            }}
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {(mod.tags || []).map((tag, idx) => (
              <div
                key={idx}
                className="bg-secondary text-secondary-foreground px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5"
              >
                {tag}{" "}
                <button
                  type="button"
                  onClick={() =>
                    setMod({
                      ...mod,
                      tags: mod.tags?.filter((_, i) => i !== idx) || [],
                    })
                  }
                  className="hover:text-destructive transition-colors ml-1"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
