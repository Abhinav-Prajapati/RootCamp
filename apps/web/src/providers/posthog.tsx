/**
 * PostHogProvider — wraps the app with posthog-js/react's context so
 * usePostHog() and useAnalytics() work anywhere in the tree.
 */
import React from 'react';
import { PostHogProvider as BasePostHogProvider } from 'posthog-js/react';

import { posthog } from '@/lib/posthog';

export const PostHogProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <BasePostHogProvider client={posthog}>
      {children}
    </BasePostHogProvider>
  );
};
