import React from 'react';
import { RouterProvider } from 'react-router-dom';

import { Toaster } from "@/components/ui/sonner";

import { AppProvider } from './app/provider';
import { createAppRouter } from './app/router';

const router = createAppRouter();

const App: React.FC = () => {
  const isDev = import.meta.env.VITE_APP_ENV === 'development';

  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster position="top-center" duration={3000} />
      {isDev && (
        <div className="fixed bottom-4 right-4 bg-yellow-500 text-black px-3 py-1 rounded-full text-xs font-bold z-50 shadow-lg pointer-events-none">
          DEV ENVIRONMENT
        </div>
      )}
    </AppProvider>
  );
};

export default App;
// commit to test CICD