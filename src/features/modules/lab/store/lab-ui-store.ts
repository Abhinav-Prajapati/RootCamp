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


export function useLabDerivedTheme(globalTheme: 'dark' | 'light') {
  const isDark = globalTheme === 'dark'

  const colors = {
    bg: isDark ? '#0d0d0d' : '#ffffff',
    sidebarBg: isDark ? '#111111' : '#f8f8f8',
    contentBg: isDark ? '#141414' : '#fafafa',
    termBg: isDark ? '#000' : '#1a1a1a',
    border: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
    text: isDark ? '#e8e8e8' : '#111111',
    textMuted: isDark ? '#6b6b6b' : '#888888',
    accent: '#22d3a0',
    accentBlue: '#3b82f6',
    cardBg: isDark ? '#1a1a1a' : '#f0f0f0',
    cardBorder: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)',

    sidebarActiveBg: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    sidebarHoverBg: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
    logoText: isDark ? '#ffffff' : '#111111',
    sectionLabel: isDark ? '#3d3d3d' : '#cccccc',
  }

  return { isDark, colors }
}