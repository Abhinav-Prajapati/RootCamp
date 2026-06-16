/**
 * Root application provider. Composes all global context providers
 * (react-query, auth, emulator) into a single wrapper.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

import { queryClient } from '@/lib/react-query';
import { AuthProvider } from '@/providers/auth';
export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </QueryClientProvider>
  );
};