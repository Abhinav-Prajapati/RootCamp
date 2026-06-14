import React from "react";
import { useBuilderStore } from "../store/use-builder-store";
import type { BuilderConfig, FieldConfig } from "../types";

export const PropertiesPanel: React.FC<{ config: BuilderConfig }> = ({ config }) => {
  const { content, selectedId, updateBlockProps } = useBuilderStore();

  const selectedItem = content.find((c) => c.id === selectedId);

  if (!selectedItem) {
    return (
      <div className="w-80 flex-shrink-0 border-l border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex h-full items-center justify-center text-sm text-zinc-400">
          Select an item to edit its properties
        </div>
      </div>
    );
  }

  const componentConfig = config.components[selectedItem.type];
  if (!componentConfig) return null;

  const handlePropChange = (key: string, value: any) => {
    updateBlockProps(selectedItem.id, { [key]: value });
  };

  return (
    <div className="w-80 flex-shrink-0 overflow-y-auto border-l border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-6 border-b border-zinc-100 pb-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {selectedItem.type} Settings
        </h2>
        <p className="text-xs text-zinc-500">Edit properties for this component</p>
      </div>

      <div className="flex flex-col gap-4">
        {Object.entries(componentConfig.fields).map(([key, field]) => {
          const fieldConfig = field as FieldConfig;
          const value = selectedItem.props[key] ?? fieldConfig.defaultValue ?? "";

          return (
            <div key={key} className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {fieldConfig.label || key}
              </label>

              {fieldConfig.type === "text" && (
                <input
                  type="text"
                  value={value}
                  onChange={(e) => handlePropChange(key, e.target.value)}
                  className="rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-700 dark:focus:border-indigo-500"
                />
              )}

              {fieldConfig.type === "textarea" && (
                <textarea
                  value={value}
                  onChange={(e) => handlePropChange(key, e.target.value)}
                  rows={4}
                  className="rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-700 dark:focus:border-indigo-500"
                />
              )}

              {fieldConfig.type === "boolean" && (
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={!!value}
                    onChange={(e) => handlePropChange(key, e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-zinc-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-zinc-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:border-zinc-600 dark:bg-zinc-700 dark:peer-focus:ring-indigo-800"></div>
                </label>
              )}

              {fieldConfig.type === "select" && fieldConfig.options && (
                <select
                  value={value}
                  onChange={(e) => handlePropChange(key, e.target.value)}
                  className="rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-700 dark:focus:border-indigo-500"
                >
                  {fieldConfig.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}
              {fieldConfig.type === "slider" && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={fieldConfig.min ?? 0}
                    max={fieldConfig.max ?? 100}
                    step={fieldConfig.step ?? 1}
                    value={value}
                    onChange={(e) => handlePropChange(key, Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                  <span className="w-8 text-right text-xs font-mono text-zinc-500">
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
