import { Globe, Lock, Download, Loader2, Upload, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { convertToWebP } from "@/lib/image-utils";
import { useState, useRef } from "react";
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
  setMod: (mod: ModuleData | ((prev: ModuleData) => ModuleData)) => void;
  exportData: () => Promise<void>;
  isExporting: boolean;
}

export function ModuleConfigPanel({ mod, setMod, exportData, isExporting }: ModuleConfigPanelProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      
      file = await convertToWebP(file);
      
      const presignedRes = await (apiClient.api as any).storage['presigned-url'].$post({
        json: {
          filename: file.name,
          folder: 'modules'
        }
      });

      if (!presignedRes.ok) {
        throw new Error('Failed to get presigned URL');
      }

      const { presignedUrl, publicUrl } = await presignedRes.json();

      const uploadRes = await fetch(presignedUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to upload image');
      }

      setMod((prev: ModuleData) => ({ ...prev, imageUrl: publicUrl }));
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Image upload failed:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <AccordionItem value="module-config" className="border-b border-border/50">
      <AccordionTrigger className="px-4 py-3 pt-4 hover:no-underline text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        Module Config
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4 pt-4 flex flex-col gap-5 bg-zinc-950">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground">
            Visibility
          </span>
          <Button
            size="sm"
            onClick={() =>
              setMod((prev: ModuleData) => ({ ...prev, isPublished: !prev.isPublished }))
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
              setMod((prev: ModuleData) => ({ ...prev, title: newTitle, slug: newSlug }));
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
            onChange={(e) => setMod((prev: ModuleData) => ({ ...prev, slug: e.target.value }))}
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
            onChange={(e) => setMod((prev: ModuleData) => ({ ...prev, category: e.target.value }))}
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
              onValueChange={(value) => setMod((prev: ModuleData) => ({ ...prev, difficulty: value }))}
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
              onValueChange={(value) => setMod((prev: ModuleData) => ({ ...prev, type: value }))}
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
                e.preventDefault();
                const input = e.currentTarget;
                const value = input.value.trim();
                if (value) {
                  setMod((prev: ModuleData) => ({
                    ...prev,
                    tags: [...(prev.tags || []), value],
                  }));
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
                    setMod((prev: ModuleData) => ({
                      ...prev,
                      tags: prev.tags?.filter((_, i) => i !== idx) || [],
                    }))
                  }
                  className="hover:text-destructive transition-colors ml-1"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Label
            htmlFor="mod-theme-color"
            className="text-xs font-semibold text-muted-foreground"
          >
            Theme Color
          </Label>
          <div className="flex items-center gap-2">
            <div className="relative w-6 h-6 rounded-full overflow-hidden border border-border/50 shrink-0 cursor-pointer shadow-sm">
              <input
                type="color"
                value={mod.themeColor || "#10b981"}
                onChange={(e) => setMod((prev: ModuleData) => ({ ...prev, themeColor: e.target.value }))}
                className="absolute -top-2 -left-2 w-10 h-10 p-0 border-0 cursor-pointer"
              />
            </div>
            <Input
              id="mod-theme-color"
              value={mod.themeColor || "#10b981"}
              onChange={(e) => setMod((prev: ModuleData) => ({ ...prev, themeColor: e.target.value }))}
              className="h-8 w-24 font-mono text-xs text-muted-foreground bg-muted/20"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-semibold text-muted-foreground">
            Illustration Image
          </Label>
          <div className="flex flex-col gap-2">
            {mod.imageUrl && showImage && (
              <div className="relative w-full h-32 rounded-md border border-border/50 overflow-hidden bg-muted/20 flex items-center justify-center">
                <img src={mod.imageUrl} alt="Module Illustration" className="max-h-full max-w-full object-contain" />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0 w-9 h-9 border-border/50"
                onClick={() => setShowImage(!showImage)}
                disabled={!mod.imageUrl}
                title={showImage ? "Hide Image" : "Show Image"}
              >
                {showImage ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs font-medium border-border/50 h-9"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <><Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Uploading...</>
                ) : (
                  <><Upload className="w-3.5 h-3.5 mr-2" /> Upload Image</>
                )}
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <Button
            onClick={() => { void exportData(); }}
            disabled={isExporting}
            variant="outline"
            className="w-full text-xs font-medium"
          >
            {isExporting ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-2" />}
            Download JSON
          </Button>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
