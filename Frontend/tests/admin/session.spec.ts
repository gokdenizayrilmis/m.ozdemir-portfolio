import { expect, test } from '../support/test';
import { mockAdminApi } from '../support/admin-mock';

// Regression: P3 #31 — the admin access token was persisted in sessionStorage,
// where any injected script could read it. It now lives only in memory and a
// reload restores the session through the HttpOnly refresh cookie.
// P3 #32 — the login response no longer duplicates the token.

const storedTokens = (page: import('@playwright/test').Page) =>
  page.evaluate(() =>
    [sessionStorage, localStorage].flatMap((s) =>
      Object.keys(s).filter((k) => /token/i.test(k) || /e2e-(mock|login)-token/.test(s.getItem(k) ?? '')),
    ),
  );

test('login keeps the access token out of Web Storage', async ({ page, context }) => {
  const api = await mockAdminApi(context);
  await context.route(/:5145\/api\/auth\/login$/, (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        isSuccess: true, message: '', errors: [],
        data: { accessToken: 'e2e-login-token', email: 'e2e@example.test', fullName: 'E2E', role: 'Admin' },
      }),
    }),
  );
  // Start logged out: the first refresh attempt fails.
  let refreshAllowed = false;
  await context.route(/:5145\/api\/auth\/refresh$/, (route) =>
    refreshAllowed ? route.fallback() : route.fulfill({ status: 401, body: '' }),
  );

  await page.goto('/admin/login');
  await page.getByLabel(/e-?posta/i).fill('e2e@example.test');
  await page.getByLabel(/şifre/i).fill('not-a-real-password');
  const leadsRequest = page.waitForRequest((r) => r.url().includes('/api/leads') && r.method() === 'GET');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/admin$/);

  // The in-memory token is used for API calls…
  expect((await leadsRequest).headers()['authorization']).toBe('Bearer e2e-login-token');
  // …but never written to storage.
  expect(await storedTokens(page)).toEqual([]);

  // A reload drops memory; the session comes back through the refresh cookie.
  refreshAllowed = true;
  const before = api.refreshCalls.length;
  await page.reload();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.locator('h3', { hasText: 'Dönüşüm & Tıklama Kayıtları' })).toBeVisible();
  expect(api.refreshCalls.length).toBeGreaterThan(before);
  expect(await storedTokens(page)).toEqual([]);
});

test('a token left in storage by an older build is purged', async ({ page, context }) => {
  await context.addInitScript(() => sessionStorage.setItem('clinic_admin_token', 'stale-token'));
  await mockAdminApi(context);
  const leadsRequest = page.waitForRequest((r) => r.url().includes('/api/leads') && r.method() === 'GET');
  await page.goto('/admin');
  expect((await leadsRequest).headers()['authorization']).toBe('Bearer e2e-mock-token');
  expect(await page.evaluate(() => sessionStorage.getItem('clinic_admin_token'))).toBeNull();
});
