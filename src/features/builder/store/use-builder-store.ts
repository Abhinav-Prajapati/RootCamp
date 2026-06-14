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

// Recursive helper to find an array containing a specific id
const findParentArray = (
  items: ComponentState[],
  id: string
): { array: ComponentState[]; index: number } | null => {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.id === id) {
      return { array: items, index: i };
    }
    if (item.zones) {
      for (const key in item.zones) {
        const found = findParentArray(item.zones[key], id);
        if (found) return found;
      }
    }
  }
  return null;
};

// Helper to find a specific item by ID
const findItem = (items: ComponentState[], id: string): ComponentState | null => {
  const result = findParentArray(items, id);
  if (result) {
    return result.array[result.index];
  }
  return null;
};

// Helper to find a target array by parentId and zone
const findTargetArray = (
  items: ComponentState[],
  parentId: string | null,
  zone: string
): ComponentState[] | null => {
  if (parentId === null || parentId === "root") {
    return items;
  }
  const parentItem = findItem(items, parentId);
  if (parentItem) {
    if (!parentItem.zones) parentItem.zones = {};
    if (!parentItem.zones[zone]) parentItem.zones[zone] = [];
    return parentItem.zones[zone];
  }
  return null;
};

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
