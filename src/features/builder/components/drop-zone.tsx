import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { BuilderConfig, ComponentState } from "../types";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBuilderStore } from "../store/use-builder-store";
import { Trash2, GripVertical } from "lucide-react";

interface CanvasItemProps {
  item: ComponentState;
  config: BuilderConfig;
}

export const CanvasItem: React.FC<CanvasItemProps> = ({ item, config }) => {
  const { selectedId, selectBlock, removeBlock } = useBuilderStore();
  const isSelected = selectedId === item.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    data: { type: "CanvasItem", item },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const componentConfig = config.components[item.type];
  if (!componentConfig) return null;

  const renderZone = (zoneName: string) => {
    const zoneItems = item.zones?.[zoneName] || [];
    return (
      <DropZone
        parentId={item.id}
        zoneName={zoneName}
        items={zoneItems}
        config={config}
        className="w-full"
      />
    );
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-lg border-2 bg-white transition-all dark:bg-zinc-950 ${
        isSelected
          ? "border-indigo-500 shadow-md"
          : "border-transparent hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(item.id);
      }}
    >
      <div
        className={`absolute -top-3 right-4 z-10 flex items-center gap-1 rounded-md border border-zinc-200 bg-white p-1 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 dark:border-zinc-800 dark:bg-zinc-900 ${
          isSelected ? "opacity-100" : ""
        }`}
      >
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab rounded bg-transparent p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <GripVertical className="h-4 w-4 text-zinc-500" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            removeBlock(item.id);
          }}
          className="cursor-pointer rounded bg-transparent p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 relative z-0">
        {componentConfig.render(item.props, renderZone)}
      </div>
    </div>
  );
};

interface DropZoneProps {
  parentId: string; // "root" or the parent component's id
  zoneName: string; // "main", "col-1", etc.
  items: ComponentState[];
  config: BuilderConfig;
  className?: string;
  placeholder?: React.ReactNode;
}

export const DropZone: React.FC<DropZoneProps> = ({
  parentId,
  zoneName,
  items,
  config,
  className,
  placeholder,
}) => {
  const droppableId = `zone-${parentId}-${zoneName}`;
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
    data: {
      parentId,
      zoneName,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[100px] rounded-lg transition-colors ${
        isOver
          ? "border-2 border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20"
          : "border-2 border-dashed border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/20"
      } ${className || ""}`}
    >
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        {items.length === 0 ? (
          <div className="flex h-full min-h-[100px] w-full items-center justify-center text-sm text-zinc-400">
            {placeholder || "Drag components here"}
          </div>
        ) : (
          <div className="flex flex-col p-2 gap-2">
            {items.map((item) => (
              <CanvasItem key={item.id} item={item} config={config} />
            ))}
          </div>
        )}
      </SortableContext>
    </div>
  );
};
