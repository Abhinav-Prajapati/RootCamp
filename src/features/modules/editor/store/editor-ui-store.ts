import { create } from 'zustand'

import type { ModuleData } from '../../types'

interface EditorUIState {
  // Dashboard State
  editingModule: ModuleData | null
  setEditingModule: (mod: ModuleData | null) => void

  // Editor State
  activeTab: 'config' | number
  setActiveTab: (tab: 'config' | number) => void
  
  mod: ModuleData | null
  setMod: (updater: ModuleData | null | ((prev: ModuleData | null) => ModuleData | null)) => void
}

export const useEditorUIStore = create<EditorUIState>((set) => ({
  editingModule: null,
  setEditingModule: (mod) => set({ editingModule: mod }),

  activeTab: 'config',
  setActiveTab: (tab) => set({ activeTab: tab }),

  mod: null,
  setMod: (updater) => set((state) => ({
    mod: typeof updater === 'function' ? updater(state.mod) : updater
  })),
}))
