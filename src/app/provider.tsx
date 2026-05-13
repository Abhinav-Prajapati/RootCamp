import React from 'react';
import { AuthProvider } from '@/providers/auth';
import { ThemeProvider } from '@/components/theme-provider';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </ThemeProvider>
  );
};