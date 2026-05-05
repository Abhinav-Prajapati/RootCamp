import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
// Import your AdminRoute here if you implemented it from the previous steps
// import { AdminRoute } from './components/auth/AdminRoute'; 

import RootCampLanding from './pages/RootCampLanding';
import TerminalPage from './pages/TerminalPage';
import LabPage from './pages/LabPage';
import ModulesPage from './pages/ModulesPage';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootCampLanding />,
  },
  {
    path: "/auth",
    element: <AuthPage />,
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
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
};

export default App;