/**
 * @file useModuleSidebar.ts
 * @description Encapsulates derived state for the ModuleSidebar view:
 * theme-aware color palette, display name, and avatar initials.
 */

export interface SidebarUser {
  email?: string;
  user_metadata?: { full_name?: string; name?: string };
}

export function useModuleSidebar(theme: 'dark' | 'light', user: SidebarUser | null) {
  const isDark = theme === 'dark';

  const colors = {
    bg: isDark ? '#111111' : '#f8f8f8',
    border: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
    text: isDark ? '#e8e8e8' : '#111111',
    textMuted: isDark ? '#555555' : '#aaaaaa',
    accent: '#22d3a0',
    activeBg: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    hoverBg: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
    logoText: isDark ? '#ffffff' : '#111111',
    sectionLabel: isDark ? '#3d3d3d' : '#cccccc',
  };

  const displayName = user?.user_metadata?.full_name
    || user?.user_metadata?.name
    || user?.email?.split('@')[0]
    || 'Guest';

  const initials = displayName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);

  return { isDark, colors, displayName, initials };
}
