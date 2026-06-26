/**
 * usePageView — fires a PostHog $pageview event on every React Router
 * navigation. Must be called inside a component that is a descendant of
 * <RouterProvider>, i.e. within a route component or the App shell.
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { posthog } from '@/lib/posthog';

export function usePageView() {
  const location = useLocation();

  useEffect(() => {
    posthog.capture('$pageview', {
      path: location.pathname,
      search: location.search,
    });
  }, [location.pathname, location.search]);
}
