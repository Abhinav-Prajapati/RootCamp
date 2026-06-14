import React from "react";
import { useBuilderStore } from "../store/use-builder-store";
import type { BuilderConfig } from "../types";
import { DropZone } from "./drop-zone";

export const Canvas: React.FC<{ config: BuilderConfig }> = ({ config }) => {
  const { content, selectBlock } = useBuilderStore();

  return (
    <div
      className="flex flex-1 flex-col overflow-y-auto p-8"
      onClick={() => selectBlock(null)}
    >
      <div className="mx-auto w-full max-w-4xl">
        <DropZone
          parentId="root"
          zoneName="main"
          items={content}
          config={config}
          className="bg-white shadow-sm dark:bg-zinc-950"
          placeholder="Drag components here to start building"
        />
      </div>
    </div>
  );
};
