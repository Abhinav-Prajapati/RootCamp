import React from 'react';
import { RouterProvider } from 'react-router-dom';

import { Toaster } from "@/components/ui/sonner";

import { AppProvider } from './app/provider';
import { createAppRouter } from './app/router';

const router = createAppRouter();

const App: React.FC = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster position="top-center" duration={3000} />
    </AppProvider>
  );
};

export default App;