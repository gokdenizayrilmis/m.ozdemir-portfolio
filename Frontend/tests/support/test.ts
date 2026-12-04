import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';
export type { Page, Route, BrowserContext } from '@playwright/test';

/** Hosts that receive analytics hits. Tests must never reach them. */
export const ANALYTICS_URL = /^https?:\/\/([^/]+\.)?(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net)\//;

/**
 * Every spec imports `test` from here instead of '@playwright/test'.
 * The auto fixture aborts analytics requests in every context, so e2e runs
 * never pollute GA/GTM data — even against a reused dev server or a
 * production URL (PLAYWRIGHT_BASE_URL) where analytics is enabled.
 */
export const test = base.extend<{ blockAnalytics: string[] }>({
  blockAnalytics: [
    async ({ context }, use) => {
      const blocked: string[] = [];
      await context.route(ANALYTICS_URL, (route) => {
        blocked.push(route.request().url());
        return route.abort('blockedbyclient');
      });
      // A reused dev server or a production URL may have tags configured, which shows the
      // cookie banner over page content. Start every page with consent already refused.
      await context.addInitScript(() => {
        try {
          if (!localStorage.getItem('clinic_cookie_consent')) {
            localStorage.setItem(
              'clinic_cookie_consent',
              JSON.stringify({ version: 1, analytics: false, marketing: false, updatedAt: new Date().toISOString() })
            );
          }
        } catch {
          // Storage can be unavailable on opaque origins (about:blank).
        }
      });
      await use(blocked);
    },
    { auto: true },
  ],
});
