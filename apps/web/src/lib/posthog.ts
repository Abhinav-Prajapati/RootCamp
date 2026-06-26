/**
 * PostHog singleton.
 * Initialized once at module load time. Safe to import anywhere —
 * if VITE_POSTHOG_KEY is missing (e.g. local dev without a key),
 * posthog stays in a no-op state and no network calls are made.
 */
import posthog from 'posthog-js';

const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const host = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ?? 'https://us.i.posthog.com';

if (key) {
  posthog.init(key, {
    api_host: host,
    // We capture pageviews manually via usePageView so React Router
    // SPA navigations are tracked correctly.
    capture_pageview: false,
    capture_pageleave: true,
    persistence: 'localStorage+cookie',
  });
}

export { posthog };
