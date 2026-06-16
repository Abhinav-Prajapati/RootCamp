import { create } from 'zustand'

import type { ModuleData } from '../../types'

interface EditorUIState {
  mod: ModuleData | null
  setMod: (updater: ModuleData | null | ((prev: ModuleData | null) => ModuleData | null)) => void
  activeTab: 'config' | number
  setActiveTab: (tab: 'config' | number) => void
}

export const useEditorUIStore = create<EditorUIState>((set) => ({
  mod: null,
  setMod: (updater) => set((state) => ({
    mod: typeof updater === 'function' ? updater(state.mod) : updater
  })),

  activeTab: 'config',
  setActiveTab: (tab) => set({ activeTab: tab }),
}))
