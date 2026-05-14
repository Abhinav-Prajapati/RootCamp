/**
 * @file useLabTheme.ts
 * @description Manages theme state for the interactive lab — localStorage persistence,
 * DOM class toggling, toggle handler, and derived color palette.
 */

import { useState, useEffect } from 'react';

function getInitialTheme(): 'dark' | 'light' {
  try {
    const stored = localStorage.getItem('lab-theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { }
  return 'dark';
}

export function useLabTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try { localStorage.setItem('lab-theme', theme); } catch { }
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));

  const isDark = theme === 'dark';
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
  };

  return { theme, isDark, toggleTheme, colors };
}
