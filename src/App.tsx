import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';

import RootCampLanding from './pages/RootCampLanding';
import TerminalPage from './pages/TerminalPage';
import LabPage from './pages/LabPage';
import ModulesPage from './pages/ModulesPage';
import AdminPage from './pages/AdminPage';

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootCampLanding />,
  },
  {
    path: "/lab",
    element: <LabPage />,
  },
  {
    path: "/modules",
    element: <ModulesPage />,
  },
  {
    path: "/module/:slug",
    element: <TerminalPage />,
  },
  {
    path: "/admin",
    element: <AdminPage />,
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  }
]);

const App: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default App;