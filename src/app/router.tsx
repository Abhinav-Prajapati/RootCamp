import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminRoute } from '@/features/auth';

import { LoginRoute } from '@/features/auth/routes/login';
import { RegisterRoute } from '@/features/auth/routes/register';

import RootCampLanding from '@/features/landing-page/routes/landing-route';
import TerminalManagerPage from '@/features/admin/routes/TerminalManagerPage';
import AdminDashboard from '@/features/admin/routes/AdminDashboard';

import ModulesRoute from '@/features/modules/routes/modules-route';
import InteractiveLabRoute from '@/features/modules/routes/interactive-lab-route';
import CourseEditorRoute from '@/features/modules/routes/course-editor-route';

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
      element: <ModulesRoute />, // <-- Updated
    },
    {
      path: "/module/:slug",
      element: <InteractiveLabRoute />, // <-- Updated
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
          <CourseEditorRoute /> {/* <-- Updated */}
        </AdminRoute>
      ),
    },
    {
      path: "*",
      element: <Navigate to="/" replace />,
    }
  ]);