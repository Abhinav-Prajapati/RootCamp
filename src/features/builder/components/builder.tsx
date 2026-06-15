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
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { BuilderConfig, ComponentState, BuilderStateJSON } from "../types";
import { useBuilderStore } from "../store/use-builder-store";

export interface BuilderRootProps {
  config: BuilderConfig;
  initialData?: any;
  onSave?: (data: BuilderStateJSON) => void;
  onChange?: (data: BuilderStateJSON) => void;
  children?: React.ReactNode;
}

export const BuilderRoot: React.FC<BuilderRootProps> = ({ config, initialData, onChange, children }) => {
  const { content, addBlock, moveBlock, setContent, getJSON } = useBuilderStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  // Initialize data if provided on mount
  React.useEffect(() => {
    if (initialData?.content) {
      setContent(initialData.content);
    }
  }, [initialData, setContent]);

  React.useEffect(() => {
    if (!onChange) return;
    const unsub = useBuilderStore.subscribe((state) => {
      onChange({ content: state.content });
    });
    return unsub;
  }, [onChange]);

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
      const overData = over.data.current as { parentId: string; zoneName: string } | undefined;
      if (overData) {
        targetParentId = overData.parentId;
        targetZone = overData.zoneName;
      }
    } else {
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
        targetIndex = result.index;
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
      let finalIndex = targetIndex;
      if (finalIndex === -1) {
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
      {children}
      <DragOverlay>
        {activeId ? (
          <div className="rounded-md border border-border bg-background p-3 shadow-lg">
            Dragging: {activeId.replace("palette-", "")}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
