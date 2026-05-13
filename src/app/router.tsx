import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminRoute } from '@/features/auth/components/AdminRoute';

import { LoginRoute } from './routes/auth/login';
import { RegisterRoute } from './routes/auth/register';

import RootCampLanding from '@/pages/RootCampLanding';
import InteractiveLabPage from '@/pages/TerminalLessonView/page';
import TerminalManagerPage from '@/pages/admin/TerminalManagerPage';
import ModulesPage from '@/pages/ModulesPage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import CourseEditorPage from '@/pages/admin/course-editor/page';

export const createAppRouter = () =>
  createBrowserRouter([
    {
      path: "/",
      element: <RootCampLanding />,
    },
    {
      path: "/auth/login",
      element: <LoginRoute />,
    },
    {
      path: "/auth/register",
      element: <RegisterRoute />,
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
      path: "/admin-dashboard/terminal",
      element: (
        <AdminRoute>
          <TerminalManagerPage />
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