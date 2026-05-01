import React, { useEffect } from 'react';

type ThemeMode = 'light' | 'dark';

/** Landing route: emulator lives at `/terminal`. */
export const ComingSoon: React.FC = () => {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as ThemeMode | null;
    const systemTheme: ThemeMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', savedTheme ?? systemTheme);
  }, []);

  return (
    <div className="min-h-screen bg-base-100 text-base-content flex items-center justify-center p-8">
      <p className="text-lg text-base-content/80">Coming soon.</p>
    </div>
  );
};

export default ComingSoon;
