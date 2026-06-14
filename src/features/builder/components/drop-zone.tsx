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
      className={`group relative w-full transition-all rounded-md outline-offset-[3px] ${
        isSelected
          ? "outline outline-2 outline-dashed outline-primary/70 bg-primary/5"
          : "outline outline-1 outline-transparent hover:outline-border hover:outline-dashed"
      }`}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(item.id);
      }}
    >
      <div
        className={`absolute -top-3 right-2 z-10 flex items-center gap-1 rounded-md border border-border bg-muted shadow-md p-0.5 opacity-0 transition-opacity group-hover:opacity-100 ${
          isSelected ? "opacity-100" : ""
        }`}
      >
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab rounded bg-transparent p-1 hover:bg-accent"
        >
          <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            removeBlock(item.id);
          }}
          className="cursor-pointer rounded bg-transparent p-1 text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative z-0 w-full">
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
      className={`w-full transition-colors ${
        isOver
          ? "ring-2 ring-primary ring-inset bg-primary/5 rounded-lg min-h-[50px]"
          : items.length === 0
            ? "border-2 border-dashed border-border min-h-[80px] rounded-lg bg-background/50"
            : ""
      } ${className || ""}`}
    >
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        {items.length === 0 ? (
          <div className="flex h-full min-h-[80px] w-full items-center justify-center text-xs text-muted-foreground">
            {placeholder || "Drag components here"}
          </div>
        ) : (
          <div className="flex flex-col w-full">
            {items.map((item) => (
              <CanvasItem key={item.id} item={item} config={config} />
            ))}
          </div>
        )}
      </SortableContext>
    </div>
  );
};
