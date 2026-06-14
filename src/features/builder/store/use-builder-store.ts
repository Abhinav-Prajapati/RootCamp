import { create } from "zustand";
import type { ComponentState, BuilderStateJSON } from "../types";
import { nanoid } from "nanoid";
import { arrayMove } from "@dnd-kit/sortable";

interface BuilderStore {
  content: ComponentState[];
  selectedId: string | null;
  
  // Actions
  setContent: (content: ComponentState[]) => void;
  addBlock: (type: string, defaultProps: Record<string, any>, index?: number) => void;
  removeBlock: (id: string) => void;
  moveBlock: (oldIndex: number, newIndex: number) => void;
  updateBlockProps: (id: string, props: Record<string, any>) => void;
  selectBlock: (id: string | null) => void;
  
  // Getters
  getJSON: () => BuilderStateJSON;
}

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  content: [],
  selectedId: null,

  setContent: (content) => set({ content }),

  addBlock: (type, defaultProps, index) => set((state) => {
    const newBlock: ComponentState = {
      id: nanoid(),
      type,
      props: { ...defaultProps },
    };
    
    const newContent = [...state.content];
    if (typeof index === "number" && index >= 0 && index <= newContent.length) {
      newContent.splice(index, 0, newBlock);
    } else {
      newContent.push(newBlock);
    }
    
    return { content: newContent, selectedId: newBlock.id };
  }),

  removeBlock: (id) => set((state) => ({
    content: state.content.filter((block) => block.id !== id),
    selectedId: state.selectedId === id ? null : state.selectedId,
  })),

  moveBlock: (oldIndex, newIndex) => set((state) => ({
    content: arrayMove(state.content, oldIndex, newIndex),
  })),

  updateBlockProps: (id, props) => set((state) => ({
    content: state.content.map((block) => 
      block.id === id ? { ...block, props: { ...block.props, ...props } } : block
    )
  })),

  selectBlock: (id) => set({ selectedId: id }),

  getJSON: () => ({ content: get().content }),
}));
