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
} from "@dnd-kit/sortable";
import type { BuilderConfig, ComponentState } from "../types";
import { useBuilderStore } from "../store/use-builder-store";
import { Palette } from "./palette";
import { Canvas } from "./canvas";
import { PropertiesPanel } from "./properties-panel";

interface BuilderProps {
  config: BuilderConfig;
  initialData?: any;
  onSave?: (data: BuilderStateJSON) => void;
  onChange?: (data: BuilderStateJSON) => void;
}

export const Builder: React.FC<BuilderProps> = ({ config, initialData, onSave, onChange }) => {
  const { content, addBlock, moveBlock, setContent, getJSON } = useBuilderStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  // Initialize data if provided on mount
  React.useEffect(() => {
    if (initialData?.content) {
      setContent(initialData.content);
    }
  }, [initialData, setContent]);

  // Trigger onChange whenever the content changes
  React.useEffect(() => {
    if (onChange) {
      onChange(getJSON());
    }
  }, [content, onChange, getJSON]);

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

  const handleDragOver = (_event: DragOverEvent) => {
    // For nested dnd-kit, complex moving logic happens here
    // But for simplicity with our immer store, we can do most logic onDragEnd
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeIdString = String(active.id);
    const overIdString = String(over.id);

    // Is it a zone drop? (Empty container or hovering over the container directly)
    const isOverZone = overIdString.startsWith("zone-");
    
    // Find target details
    let targetParentId: string | null = null;
    let targetZone: string = "";
    let targetIndex = -1; // -1 means append to end

    if (isOverZone) {
      // over.data holds { parentId, zoneName } from our DropZone
      const overData = over.data.current as { parentId: string; zoneName: string } | undefined;
      if (overData) {
        targetParentId = overData.parentId;
        targetZone = overData.zoneName;
      }
    } else {
      // We hovered over another item. We need to insert adjacent to it.
      // So we must find its parent and zone.
      // We can use a recursive search or just rely on the sortable data
      // For a CanvasItem, active.data might hold it, but over.data holds the sortable info.
      // It's easier if we pass the container info into the item's data, or just use the store to find it.
      const searchParent = (items: ComponentState[], id: string, pid: string | null, z: string): { parentId: string | null, zone: string, index: number } | null => {
        for (let i = 0; i < items.length; i++) {
          if (items[i].id === id) return { parentId: pid, zone: z, index: i };
          const zns = items[i].zones;
          if (zns) {
            for (const key in zns) {
              const res = searchParent(zns[key], id, items[i].id, key);
              if (res) return res;
            }
          }
        }
        return null;
      };

      const result = searchParent(content, overIdString, "root", "main");
      if (result) {
        targetParentId = result.parentId;
        targetZone = result.zone;
        targetIndex = result.index; // Insert before or after based on dnd-kit behavior (usually handled by sortable arrayMove, but here we explicitly splice)
        // Simplification: just insert at the hovered index
      }
    }

    if (!targetZone) return;

    // 1. Palette item dropped
    if (activeIdString.startsWith("palette-")) {
      const type = activeIdString.replace("palette-", "");
      const componentConfig = config.components[type];
      
      if (!componentConfig) return;

      const defaultProps = componentConfig.defaultProps || {};
      addBlock(type, defaultProps, targetParentId, targetZone, targetIndex !== -1 ? targetIndex : undefined);
      return;
    }

    // 2. Existing item moved
    if (activeIdString !== overIdString) {
      // If targetIndex is -1, it means we drop at the end of the zone.
      // Let's find the current length of the target array to append it properly.
      let finalIndex = targetIndex;
      if (finalIndex === -1) {
         // Appending to the end of the target zone
         // We can just use a large number, splice will handle it
         finalIndex = 99999;
      }

      moveBlock(activeIdString, targetParentId, targetZone, finalIndex);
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
      <div className="flex h-screen w-full flex-col overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
        <div className="flex h-14 flex-shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="font-semibold text-zinc-800 dark:text-zinc-200">
            Page Builder
          </div>
          <div className="flex gap-2">
            {onSave && (
              <button
                onClick={() => onSave(getJSON())}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Save Changes
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <Palette config={config} />
          <Canvas config={config} />
          <PropertiesPanel config={config} />
        </div>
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
