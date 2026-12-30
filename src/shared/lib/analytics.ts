import posthog from 'posthog-js';

export type AnalyticsEvent =
  | 'product_viewed'
  | 'search_performed'
  | 'favorite_toggled'
  | 'cart_item_added'
  | 'cart_item_removed'
  | 'cart_cleared'
  | 'checkout_started'
  | 'order_created';

let initialized = false;

export function initAnalytics(): void {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key || initialized) {
    return;
  }

  const host = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com';

  posthog.init(key, {
    api_host: host,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    person_profiles: 'identified_only',
  });

  initialized = true;
}

export function identifyUser(user: { id: string; role: string }): void {
  if (!initialized) {
    return;
  }

  posthog.identify(user.id, { role: user.role });
}

export function resetAnalytics(): void {
  if (!initialized) {
    return;
  }

  posthog.reset();
}

export function trackEvent(event: AnalyticsEvent, properties?: Record<string, unknown>): void {
  if (!initialized) {
    return;
  }

  posthog.capture(event, properties);
}
