import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ThemeProvider } from './components/theme-provider';
import { AdminRoute } from './components/auth/AdminRoute';

import RootCampLanding from './pages/RootCampLanding';
import InteractiveLabPage from './pages/TerminalLessonView/page';
import TerminalManagerPage from './pages/admin/TerminalManagerPage';
import ModulesPage from './pages/ModulesPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import CourseEditorPage from './pages/admin/course-editor/page';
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
    path: "/admin-dashboard/terminal",
    element: (
      <AdminRoute>
        <TerminalManagerPage />
      </AdminRoute>
    ),
  },
  {
    path: "/modules",
    element: <ModulesPage />,
  },
  {
    path: "/module/:slug",
    element: <InteractiveLabPage />,
  },
  {
    path: "/admin-dashboard",
    element: (
      <AdminRoute>
        <AdminDashboard />
      </AdminRoute>
    ),
  },
  {
    path: "/admin-dashboard/courses",
    element: (
      <AdminRoute>
        <CourseEditorPage />
      </AdminRoute>
    ),
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  }
]);

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;