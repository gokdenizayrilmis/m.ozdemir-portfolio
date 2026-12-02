import type { BrowserContext, Page, Route } from '@playwright/test';

/**
 * Fully mocked admin API. A dummy token is placed in sessionStorage (the admin
 * layout only checks that one exists) and every request to the backend is
 * answered here, so admin tests need no credentials, are not rate limited,
 * and can never modify real data: non-GET requests are aborted and recorded.
 */

const seo = (title: string) => ({
  metaTitle: title,
  metaDescription: `${title} açıklaması`,
  focusKeywords: [],
  noIndex: false,
  schemaType: 'MedicalWebPage',
});

export const fixtures = {
  categories: [
    { id: 'c1', title: 'Dermatoloji', slug: 'dermatoloji', description: 'Deri hastalıkları', displayOrder: 1, seo: seo('Dermatoloji'), createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'c2', title: 'Lazer', slug: 'lazer', description: 'Lazer tedavileri', displayOrder: 2, seo: seo('Lazer'), createdAt: '2026-01-01T00:00:00.000Z' },
  ],
  treatments: [1, 2, 3].map((i) => ({
    id: `mock-t${i}`,
    title: `Mock Tedavi ${i}`,
    slug: `mock-tedavi-${i}`,
    categoryId: 'c1',
    categorySlug: 'dermatoloji',
    summary: `Mock özet ${i}`,
    htmlContent: `<h2>Bölüm ${i}</h2><p>İçerik ${i}</p>`,
    coverImageUrl: '',
    displayOrder: i,
    isPublished: true,
    faqs: [{ question: `Soru ${i}?`, answer: `Cevap ${i}.` }],
    seo: seo(`Mock Tedavi ${i}`),
    translations: {},
    createdAt: '2026-01-01T00:00:00.000Z',
  })),
  blogs: [1, 2].map((i) => ({
    id: `mock-b${i}`,
    title: `Mock Makale ${i}`,
    slug: `mock-makale-${i}`,
    summary: `Mock makale özeti ${i}`,
    htmlContent: `<p>Makale ${i}</p>`,
    coverImageUrl: '',
    author: 'Prof. Dr. Mustafa Özdemir',
    publishedAt: '2026-01-01T00:00:00.000Z',
    isPublished: true,
    tags: ['mock'],
    seo: seo(`Mock Makale ${i}`),
    translations: {},
    createdAt: '2026-01-01T00:00:00.000Z',
  })),
};

export function mockLead(i: number) {
  return {
    id: `lead-${i}`,
    sourcePageSlug: i % 2 ? '/en' : '/lazerle-leke-tedavisi',
    conversionType: i % 3 ? 'WhatsAppClick' : 'PhoneClick',
    utmSource: 'e2e-mock',
    utmMedium: 'cpc',
    utmCampaign: 'mock',
    createdAt: new Date(Date.now() - i * 60_000).toISOString(),
  };
}

type Handler = (route: Route, url: URL) => Promise<void> | void;

export interface AdminMockOptions {
  /** Endpoints (path suffix after /api, e.g. "/settings") that should fail with 500. */
  failing?: string[];
  /** Custom handlers keyed by path suffix, checked before the defaults. */
  handlers?: Record<string, Handler>;
}

const ok = (route: Route, data: unknown) =>
  route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({ isSuccess: true, message: '', errors: [], data }),
  });

const fail = (route: Route) =>
  route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ isSuccess: false, message: 'mock failure', errors: ['ServerError'] }),
  });

export async function mockAdminApi(context: BrowserContext, options: AdminMockOptions = {}) {
  const writes: string[] = [];
  const refreshCalls: string[] = [];

  await context.route(/:5145\/api\//, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, '');

    // The admin layout restores the in-memory session through the refresh cookie.
    if (request.method() === 'POST' && path === '/auth/refresh') {
      refreshCalls.push(path);
      return ok(route, { accessToken: 'e2e-mock-token', email: 'e2e@example.test', fullName: 'E2E', role: 'Admin' });
    }
    if (request.method() !== 'GET') {
      writes.push(`${request.method()} ${path}`);
      return route.abort();
    }
    for (const [suffix, handler] of Object.entries(options.handlers ?? {})) {
      if (path === suffix) return handler(route, url);
    }
    if (options.failing?.some((f) => path === f)) return fail(route);

    switch (path) {
      case '/treatments':
        return ok(route, fixtures.treatments);
      case '/categories':
        return ok(route, fixtures.categories);
      case '/blogs':
        return ok(route, fixtures.blogs);
      case '/leads/summary':
        return ok(route, {
          totalClicks: 0,
          whatsAppClicks: 0,
          phoneClicks: 0,
          byCampaign: [],
          byPage: [],
          dailyTrend: [],
          hourlyDistribution: [],
          businessHoursClicks: 0,
          afterHoursClicks: 0,
          previousPeriod: null,
        });
      case '/leads':
        return ok(route, { items: [], totalCount: 0, page: 1, pageSize: 200 });
      default:
        return fail(route);
    }
  });

  return { writes, refreshCalls };
}

/** Replaces window.confirm with a recorder that returns the configured answer. */
export async function stubConfirm(context: BrowserContext) {
  await context.addInitScript(() => {
    const w = window as unknown as { __confirms: string[]; __confirmAnswer: boolean };
    w.__confirms = [];
    w.__confirmAnswer = false;
    window.confirm = (message?: string) => {
      w.__confirms.push(String(message));
      return w.__confirmAnswer;
    };
  });
  return {
    count: (page: Page) => page.evaluate(() => (window as unknown as { __confirms: string[] }).__confirms.length),
    reset: (page: Page) => page.evaluate(() => { (window as unknown as { __confirms: string[] }).__confirms = []; }),
    answer: (page: Page, value: boolean) =>
      page.evaluate((v) => { (window as unknown as { __confirmAnswer: boolean }).__confirmAnswer = v; }, value),
  };
}
