import React from 'react';
import { RouterProvider } from 'react-router-dom';

import { Toaster } from "@/components/ui/sonner";

import { AppProvider } from './app/provider';
import { createAppRouter } from './app/router';
import { Agentation } from "agentation";

const router = createAppRouter();

const App: React.FC = () => {
  const isDev = import.meta.env.VITE_APP_ENV === 'development';

  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster position="top-center" duration={3000} />
      {isDev && (
        <Agentation />
      )}
    </AppProvider>
  );
};

export default App;

//