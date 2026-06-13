import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AppProvider } from './app/provider';
import { createAppRouter } from './app/router';
import { Toaster } from "@/components/ui/sonner";

const router = createAppRouter();

const App: React.FC = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster />
    </AppProvider>
  );
};

export default App;