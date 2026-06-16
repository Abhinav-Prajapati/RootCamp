import { create } from "zustand";
import { produce } from "immer";
import type { ComponentState, BuilderStateJSON } from "../types";
import { nanoid } from "nanoid";


interface BuilderStore {
  content: ComponentState[];
  selectedId: string | null;

  // Actions
  setContent: (content: ComponentState[]) => void;
  addBlock: (type: string, defaultProps: Record<string, any>, parentId: string | null, zone: string, index?: number) => void;
  removeBlock: (id: string) => void;
  moveBlock: (id: string, newParentId: string | null, newZone: string, newIndex: number) => void;
  updateBlockProps: (id: string, props: Record<string, any>) => void;
  selectBlock: (id: string | null) => void;

  // Getters
  getJSON: () => BuilderStateJSON;
}

import { findItem, findParentArray, findTargetArray } from "../utils/tree";

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  content: [],
  selectedId: null,

  setContent: (content) => set({ content }),

  addBlock: (type, defaultProps, parentId, zone, index) =>
    set(
      produce((state: BuilderStore) => {
        const newBlock: ComponentState = {
          id: nanoid(),
          type,
          props: { ...defaultProps },
        };

        const targetArray = findTargetArray(state.content, parentId, zone);
        if (targetArray) {
          if (typeof index === "number" && index >= 0 && index <= targetArray.length) {
            targetArray.splice(index, 0, newBlock);
          } else {
            targetArray.push(newBlock);
          }
        }
        state.selectedId = newBlock.id;
      })
    ),

  removeBlock: (id) =>
    set(
      produce((state: BuilderStore) => {
        const parentResult = findParentArray(state.content, id);
        if (parentResult) {
          parentResult.array.splice(parentResult.index, 1);
        }
        if (state.selectedId === id) {
          state.selectedId = null;
        }
      })
    ),

  moveBlock: (id, newParentId, newZone, newIndex) =>
    set(
      produce((state: BuilderStore) => {
        const parentResult = findParentArray(state.content, id);
        if (!parentResult) return;

        const [item] = parentResult.array.splice(parentResult.index, 1);
        const targetArray = findTargetArray(state.content, newParentId, newZone);

        if (targetArray) {
          targetArray.splice(newIndex, 0, item);
        } else {
          // Fallback if target is somehow lost
          parentResult.array.splice(parentResult.index, 0, item);
        }
      })
    ),

  updateBlockProps: (id, props) =>
    set(
      produce((state: BuilderStore) => {
        const item = findItem(state.content, id);
        if (item) {
          item.props = { ...item.props, ...props };
        }
      })
    ),

  selectBlock: (id) => set({ selectedId: id }),

  getJSON: () => ({ content: get().content }),
}));
