import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBuilderStore } from "../store/use-builder-store";
import type { BuilderConfig, ComponentState } from "../types";
import { Trash2, GripVertical } from "lucide-react";

interface CanvasItemProps {
  item: ComponentState;
  config: BuilderConfig;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

const CanvasItem: React.FC<CanvasItemProps> = ({ item, config, isSelected, onSelect, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const componentConfig = config.components[item.type];
  if (!componentConfig) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative mb-4 rounded-lg border-2 bg-white transition-all dark:bg-zinc-950 ${
        isSelected
          ? "border-indigo-500 shadow-md"
          : "border-transparent hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.id);
      }}
    >
      <div
        className={`absolute -top-3 right-4 flex items-center gap-1 rounded-md border border-zinc-200 bg-white p-1 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 dark:border-zinc-800 dark:bg-zinc-900 ${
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
            onRemove(item.id);
          }}
          className="cursor-pointer rounded bg-transparent p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      
      <div className="p-4">
        {componentConfig.render(item.props)}
      </div>
    </div>
  );
};

export const Canvas: React.FC<{ config: BuilderConfig }> = ({ config }) => {
  const { content, selectedId, selectBlock, removeBlock } = useBuilderStore();
  
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-droppable",
  });

  return (
    <div 
      className="flex flex-1 flex-col overflow-y-auto p-8"
      onClick={() => selectBlock(null)}
    >
      <div 
        ref={setNodeRef}
        className={`min-h-[400px] w-full max-w-4xl self-center rounded-xl border-2 border-dashed p-8 transition-colors ${
          isOver ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20" : "border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/20"
        }`}
      >
        <SortableContext items={content.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {content.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-zinc-400">
              <p>Drag components here to start building</p>
            </div>
          ) : (
            content.map((item) => (
              <CanvasItem
                key={item.id}
                item={item}
                config={config}
                isSelected={selectedId === item.id}
                onSelect={selectBlock}
                onRemove={removeBlock}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
};
