/**
 * useAnalytics — typed wrapper around PostHog's capture API.
 * Features should use this hook instead of importing posthog-js directly,
 * making it trivial to mock in tests or swap the analytics provider.
 */
import { usePostHog } from 'posthog-js/react';

export function useAnalytics() {
  const ph = usePostHog();

  return {
    /**
     * Fire a custom event.
     * @param event  Event name, e.g. 'module_started'
     * @param props  Optional key-value properties
     */
    track: (event: string, props?: Record<string, unknown>) => {
      ph?.capture(event, props);
    },
    /** Identify a user with PostHog (call after login). */
    identify: (id: string, traits?: Record<string, unknown>) => {
      ph?.identify(id, traits);
    },
    /** Reset the PostHog session (call on logout). */
    reset: () => {
      ph?.reset();
    },
  };
}
