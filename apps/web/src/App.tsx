import React from 'react';
import { Outlet, RouterProvider } from 'react-router-dom';

import { Toaster } from "@/components/ui/sonner";
import { usePageView } from '@/hooks/use-page-view';

import { AppProvider } from './app/provider';
import { createAppRouter } from './app/router';
import { Agentation } from "agentation";

const PageViewTracker: React.FC = () => {
  usePageView();
  return <Outlet />;
};

const router = createAppRouter(PageViewTracker);

const App: React.FC = () => {
  const isDev = import.meta.env.DEV;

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