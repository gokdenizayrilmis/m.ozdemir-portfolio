import { expect, test } from '@playwright/test';
import { mockAdminApi, mockLead } from '../support/admin-mock';

// Regression: P3 #24 — the lead table fetched a single page of 200 rows and
// searched client-side, so older leads were silently missing.

function pagedLeads(total: number, requests: string[]) {
  return {
    '/leads': (route: import('@playwright/test').Route, url: URL) => {
      const page = Number(url.searchParams.get('page'));
      const size = Number(url.searchParams.get('pageSize'));
      requests.push(`${page}:${size}`);
      const start = (page - 1) * size;
      const count = Math.max(0, Math.min(size, total - start));
      const items = Array.from({ length: count }, (_, k) => mockLead(start + k));
      if (start + count === total && count > 0) items[count - 1].utmSource = 'needle-source';
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ isSuccess: true, message: '', errors: [], data: { items, totalCount: total, page, pageSize: size } }),
      });
    },
  };
}

const tableHeading = (page: import('@playwright/test').Page) =>
  page.locator('h3', { hasText: 'Dönüşüm & Tıklama Kayıtları' });

test('loads every page in the range so search finds leads beyond the first 200', async ({ page, context }) => {
  const requests: string[] = [];
  await mockAdminApi(context, { handlers: pagedLeads(450, requests) });
  await page.goto('/admin');
  await expect(tableHeading(page)).toContainText('(450)');
  expect(new Set(requests)).toEqual(new Set(['1:200', '2:200', '3:200']));
  await expect(page.getByRole('status').filter({ hasText: 'kayıt var' })).toHaveCount(0);

  await page.getByPlaceholder(/ara/i).first().fill('needle-source');
  await expect(tableHeading(page)).toContainText('(1)');
});

test('caps the table at 2,000 rows and says so', async ({ page, context }) => {
  const requests: string[] = [];
  await mockAdminApi(context, { handlers: pagedLeads(2500, requests) });
  await page.goto('/admin');
  await expect(tableHeading(page)).toContainText('(2000)');
  expect(Math.max(...requests.map((r) => Number(r.split(':')[0])))).toBe(10);
  await expect(page.getByRole('status').filter({ hasText: 'Bu aralıkta 2500 kayıt var' })).toBeVisible();
});
