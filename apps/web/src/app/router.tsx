import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import { ProtectedRoute } from "@/features/auth";
import { LoginRoute } from "@/features/auth/routes/login";
import { RegisterRoute } from "@/features/auth/routes/register";
import RootCampLanding from "@/features/landing-page/routes/landing-route";
import CourseEditorRoute from "@/features/modules/routes/course-editor-route";
import InteractiveLabRoute from "@/features/modules/routes/interactive-lab-route";
import ModulesRoute from "@/features/modules/routes/modules-route";
import { ProfilePage } from "@/features/profile";
import { TerminalManagerPage } from "@/features/terminal-manager";
import BuilderTestRoute from "@/features/builder/routes/builder-test-route";
import { OnboardingRoute } from "@/features/onboarding";


export const createAppRouter = (Layout?: React.ComponentType) =>
  createBrowserRouter([
    {
      // Wrap every route with the Layout component (PageViewTracker) so
      // useLocation is available for SPA pageview tracking.
      element: Layout ? <Layout /> : undefined,
      children: [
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
          path: "/onboarding",
          element: <OnboardingRoute />,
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
          path: "/builder-test",
          element: <BuilderTestRoute />,
        },
        {
          path: "/admin-dashboard/terminal",
          element: (
            <ProtectedRoute action="manage" subject="all">
              <TerminalManagerPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/edit-module",
          element: (
            <ProtectedRoute action="create" subject="Module">
              <CourseEditorRoute />
            </ProtectedRoute>
          ),
        },
        {
          path: "/edit-module/:slug",
          element: (
            <ProtectedRoute action="update" subject="Module">
              <CourseEditorRoute />
            </ProtectedRoute>
          ),
        },
        {
          path: "*",
          element: <Navigate to="/" replace />,
        },
      ],
    },
  ]);

