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
      className="flex cursor-grab items-center rounded-md border border-border bg-card p-3 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <GripVertical className="mr-2 h-4 w-4 text-muted-foreground" />
      {type}
    </div>
  );
};

export const Palette: React.FC<PaletteProps> = ({ config }) => {
  const componentKeys = Object.keys(config.components);

  return (
    <div className="flex flex-col gap-2 p-4">
      {componentKeys.map((type) => (
        <PaletteItem key={type} type={type} />
      ))}
    </div>
  );
};
