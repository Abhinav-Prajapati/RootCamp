import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/features/auth";

import { LoginRoute } from "@/features/auth/routes/login";
import { RegisterRoute } from "@/features/auth/routes/register";

import RootCampLanding from "@/features/landing-page/routes/landing-route";
import { TerminalManagerPage } from "@/features/terminal-manager";
import { ProfilePage } from "@/features/profile";

import ModulesRoute from "@/features/modules/routes/modules-route";
import InteractiveLabRoute from "@/features/modules/routes/interactive-lab-route";
import CourseEditorRoute from "@/features/modules/routes/course-editor-route";
import MarkdownShowcaseRoute from "@/features/modules/routes/markdown-showcase-route";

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
      element: <ModulesRoute />,
    },
    {
      path: "/profile",
      element: <ProfilePage />,
    },
    {
      path: "/module/:slug",
      element: <InteractiveLabRoute />,
    },

    {
      path: "/admin-dashboard/terminal",
      element: (
        <ProtectedRoute allowedRoles={['admin']}>
          <TerminalManagerPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin-dashboard/courses",
      element: (
        <ProtectedRoute allowedRoles={['admin', 'editor']}>
          <CourseEditorRoute />
        </ProtectedRoute>
      ),
    },
    {
      path: "/admin-dashboard/courses/edit/:slug",
      element: (
        <ProtectedRoute allowedRoles={['admin', 'editor']}>
          <CourseEditorRoute />
        </ProtectedRoute>
      ),
    },
    {
      path: "/markdown-showcase",
      element: <MarkdownShowcaseRoute />,
    },
    {
      path: "*",
      element: <Navigate to="/" replace />,
    },
  ]);
