import React from "react";
import { useBuilderStore } from "../store/use-builder-store";
import type { BuilderConfig, FieldConfig } from "../types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export const PropertiesPanel: React.FC<{ config: BuilderConfig }> = ({ config }) => {
  const { content, selectedId, updateBlockProps } = useBuilderStore();

  const searchItem = (items: any[], id: string): any => {
    for (const item of items) {
      if (item.id === id) return item;
      if (item.zones) {
        for (const z in item.zones) {
          const res = searchItem(item.zones[z], id);
          if (res) return res;
        }
      }
    }
    return null;
  };

  const selectedItem = searchItem(content, selectedId || "");

  if (!selectedItem) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
        Select a component to edit its settings
      </div>
    );
  }

  const componentConfig = config.components[selectedItem.type];
  if (!componentConfig) return null;

  const handlePropChange = (key: string, value: any) => {
    updateBlockProps(selectedItem.id, { [key]: value });
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="space-y-1.5 border-b border-sidebar-border pb-4">
        <h3 className="text-sm font-semibold text-foreground">{selectedItem.type}</h3>
      </div>

      <div className="flex flex-col gap-4">
        {Object.entries(componentConfig.fields).map(([key, field]) => {
          const fieldConfig = field as FieldConfig;
          const value = selectedItem.props[key] ?? fieldConfig.defaultValue ?? "";

          return (
            <div key={key} className="space-y-2">
              {fieldConfig.type !== "boolean" && (
                <Label className="text-xs font-semibold text-muted-foreground">{fieldConfig.label || key}</Label>
              )}

              {fieldConfig.type === "text" && (
                <Input
                  type="text"
                  value={value}
                  onChange={(e) => handlePropChange(key, e.target.value)}
                  className="h-8 text-xs font-medium text-muted-foreground"
                />
              )}

              {fieldConfig.type === "textarea" && (
                <textarea
                  value={value}
                  onChange={(e) => handlePropChange(key, e.target.value)}
                  rows={4}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-medium text-muted-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              )}

              {fieldConfig.type === "boolean" && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={key}
                    checked={!!value}
                    onCheckedChange={(checked) => handlePropChange(key, checked === true)}
                  />
                  <Label htmlFor={key} className="text-xs font-semibold text-muted-foreground cursor-pointer">
                    {fieldConfig.label || key}
                  </Label>
                </div>
              )}

              {fieldConfig.type === "select" && fieldConfig.options && (
                <Select value={value} onValueChange={(val) => handlePropChange(key, val)}>
                  <SelectTrigger className="h-8 text-xs font-medium text-muted-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldConfig.options.map((opt) => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {fieldConfig.type === "slider" && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={fieldConfig.min ?? 0}
                    max={fieldConfig.max ?? 100}
                    step={fieldConfig.step ?? 1}
                    value={value}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePropChange(key, Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <span className="w-8 text-right text-xs font-mono text-muted-foreground">
                    {value}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
