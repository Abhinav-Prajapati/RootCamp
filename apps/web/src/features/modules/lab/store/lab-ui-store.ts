/**
 * Zustand store for lab UI state and a derived theme helper
 * for dark/light mode color tokens.
 */
import { create } from 'zustand'

interface LabUIState {
  activeTopicIndex: number
  setActiveTopicIndex: (index: number | ((prev: number) => number)) => void
}

export const useLabUIStore = create<LabUIState>((set) => ({
  activeTopicIndex: 0,
  setActiveTopicIndex: (updater) =>
    set((state) => ({
      activeTopicIndex: typeof updater === 'function' ? updater(state.activeTopicIndex) : updater,
    })),
}));