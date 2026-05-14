import { create } from 'zustand'

export interface TermStats {
  speed?: string
}

interface LabUIState {
  // Navigation State
  activeTopicIndex: number
  setActiveTopicIndex: (index: number | ((prev: number) => number)) => void

  // Terminal State
  isRunning: boolean
  termStats: TermStats | null
  setIsRunning: (running: boolean) => void
  setTermStats: (stats: TermStats | null) => void
  toggleTerminalRunning: () => void

  // Computed values can be accessed in components or via selectors,
  // but we store the raw state here.
}

export const useLabUIStore = create<LabUIState>((set) => ({
  // Navigation
  activeTopicIndex: 0,
  setActiveTopicIndex: (updater) =>
    set((state) => ({
      activeTopicIndex: typeof updater === 'function' ? updater(state.activeTopicIndex) : updater,
    })),

  // Terminal
  isRunning: false,
  termStats: null,
  setIsRunning: (running) => set({ isRunning: running, termStats: running ? useLabUIStore.getState().termStats : null }),
  setTermStats: (stats) => set({ termStats: stats }),
  toggleTerminalRunning: () => set((state) => ({ isRunning: !state.isRunning })),
}))

// Derived Theme Hook based on Global Theme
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
    
    // Sidebar specific derived
    sidebarActiveBg: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    sidebarHoverBg: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
    logoText: isDark ? '#ffffff' : '#111111',
    sectionLabel: isDark ? '#3d3d3d' : '#cccccc',
  }

  return { isDark, colors }
}
