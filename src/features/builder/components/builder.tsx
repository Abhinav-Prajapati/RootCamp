import React, { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type {
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from "@dnd-kit/core";
import {
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable";
import type { BuilderConfig } from "../types";
import { useBuilderStore } from "../store/use-builder-store";
import { Palette } from "./palette";
import { Canvas } from "./canvas";
import { PropertiesPanel } from "./properties-panel";

interface BuilderProps {
  config: BuilderConfig;
  initialData?: any;
}

export const Builder: React.FC<BuilderProps> = ({ config, initialData }) => {
  const { content, addBlock, moveBlock, setContent } = useBuilderStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  // Initialize data if provided on mount
  React.useEffect(() => {
    if (initialData?.content) {
      setContent(initialData.content);
    }
  }, [initialData, setContent]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    // We can handle preview logic here if needed, but for now we'll stick to simple drops.
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeIdString = String(active.id);
    const overIdString = String(over.id);

    // If we dropped a palette item onto the canvas
    if (activeIdString.startsWith("palette-")) {
      const type = activeIdString.replace("palette-", "");
      const componentConfig = config.components[type];
      
      if (!componentConfig) return;

      const defaultProps = componentConfig.defaultProps || {};
      
      // Determine where to insert
      let newIndex = content.length;
      if (overIdString !== "canvas-droppable") {
        const overIndex = content.findIndex((item) => item.id === overIdString);
        if (overIndex !== -1) {
          // Simplistic insertion logic: insert below the item we're hovering over
          newIndex = overIndex + 1;
        }
      }

      addBlock(type, defaultProps, newIndex);
      return;
    }

    // If we're sorting existing items
    if (activeIdString !== overIdString) {
      const oldIndex = content.findIndex((item) => item.id === activeIdString);
      const newIndex = content.findIndex((item) => item.id === overIdString);

      if (oldIndex !== -1 && newIndex !== -1) {
        moveBlock(oldIndex, newIndex);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-screen w-full overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
        <Palette config={config} />
        <Canvas config={config} />
        <PropertiesPanel config={config} />
      </div>

      <DragOverlay>
        {activeId ? (
          <div className="rounded-md border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
            Dragging: {activeId.replace("palette-", "")}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
