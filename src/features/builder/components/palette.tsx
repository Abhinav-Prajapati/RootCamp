import React from "react";
import { useDraggable } from "@dnd-kit/core";
import type { BuilderConfig } from "../types";
import { GripVertical } from "lucide-react";

interface PaletteProps {
  config: BuilderConfig;
}

const PaletteItem: React.FC<{ type: string }> = ({ type }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `palette-${type}`,
    data: { type },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="mb-2 flex cursor-grab items-center rounded-md border border-zinc-200 bg-white p-3 text-sm font-medium shadow-sm transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
    >
      <GripVertical className="mr-2 h-4 w-4 text-zinc-400" />
      {type}
    </div>
  );
};

export const Palette: React.FC<PaletteProps> = ({ config }) => {
  const componentKeys = Object.keys(config.components);

  return (
    <div className="w-64 flex-shrink-0 border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Components
      </h2>
      <div className="flex flex-col">
        {componentKeys.map((type) => (
          <PaletteItem key={type} type={type} />
        ))}
      </div>
    </div>
  );
};
