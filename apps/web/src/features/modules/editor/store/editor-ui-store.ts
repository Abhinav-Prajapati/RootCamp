import { create } from 'zustand'

import type { ModuleData } from '../../types'

interface EditorUIState {
  mod: ModuleData | null
  setMod: (updater: ModuleData | null | ((prev: ModuleData | null) => ModuleData | null)) => void
  savedMod: ModuleData | null
  setSavedMod: (mod: ModuleData | null) => void
  activeTab: 'config' | number
  setActiveTab: (tab: 'config' | number) => void
  activeTopicTab: string
  setActiveTopicTab: (tab: string) => void
}

export const useEditorUIStore = create<EditorUIState>((set) => ({
  mod: null,
  setMod: (updater) => set((state) => ({
    mod: typeof updater === 'function' ? updater(state.mod) : updater
  })),

  savedMod: null,
  setSavedMod: (mod) => set({ savedMod: mod }),

  activeTab: 'config',
  setActiveTab: (tab) => set({ activeTab: tab, activeTopicTab: 'topic-content' }),

  activeTopicTab: 'topic-content',
  setActiveTopicTab: (tab) => set({ activeTopicTab: tab }),
}))
