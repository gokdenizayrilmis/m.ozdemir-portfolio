import { expect, test } from '../support/test';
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

// BUG-03 follow-up: the conversion summary lists how many conversions came
// from each site language.
test('conversion summary shows the TR / EN / AR breakdown', async ({ page, context }) => {
  const summary = {
    totalClicks: 30, whatsAppClicks: 22, phoneClicks: 8,
    byCampaign: [], byPage: [], dailyTrend: [], hourlyDistribution: [],
    businessHoursClicks: 0, afterHoursClicks: 0, previousPeriod: null,
    byLocale: [
      { locale: 'tr', total: 21, whatsApp: 15, phone: 6 },
      { locale: 'en', total: 6, whatsApp: 5, phone: 1 },
      { locale: 'ar', total: 3, whatsApp: 2, phone: 1 },
    ],
  };
  await mockAdminApi(context, {
    handlers: {
      '/leads/summary': (route) =>
        route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ isSuccess: true, message: '', errors: [], data: summary }),
        }),
    },
  });
  await page.goto('/admin');

  const breakdown = page.getByTestId('locale-breakdown');
  await expect(breakdown).toBeVisible();
  for (const [locale, count, pct] of [['tr', '21', '%70'], ['en', '6', '%20'], ['ar', '3', '%10']]) {
    const tile = breakdown.locator(`li[data-locale="${locale}"]`);
    await expect(tile).toContainText(locale.toUpperCase());
    await expect(tile).toContainText(count);
    await expect(tile).toContainText(pct);
  }
  await expect(breakdown.getByRole('img')).toHaveAttribute('aria-label', 'TR %70, EN %20, AR %10');
});

test('locale breakdown renders zeros when the API has no locale data', async ({ page, context }) => {
  await mockAdminApi(context);
  await page.goto('/admin');
  const tiles = page.getByTestId('locale-breakdown').locator('li');
  await expect(tiles).toHaveCount(3);
  await expect(tiles.first()).toContainText('%0');
});

// The WhatsApp and phone KPI cards show that channel's trend over the range.
test('channel cards show a sparkline with the peak and hover details', async ({ page, context }) => {
  const wa = [0, 1, 0, 5, 2, 0, 3];
  const ph = [1, 0, 0, 2, 0, 0, 1];
  const dailyTrend = wa.map((w, i) => ({
    date: `2026-11-2${i}`, label: `2${i} Kas`, whatsApp: w, phone: ph[i], total: w + ph[i],
  }));
  await mockAdminApi(context, {
    handlers: {
      '/leads/summary': (route) =>
        route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({
            isSuccess: true, message: '', errors: [],
            data: {
              totalClicks: 15, whatsAppClicks: 11, phoneClicks: 4, byCampaign: [], byPage: [], dailyTrend,
              hourlyDistribution: [], businessHoursClicks: 0, afterHoursClicks: 0, previousPeriod: null,
            },
          }),
        }),
    },
  });
  await page.goto('/admin');

  const waSpark = page.getByTestId('sparkline-whatsApp');
  const phSpark = page.getByTestId('sparkline-phone');
  await expect(waSpark).toContainText('Son 30 Gün · günlük');
  await expect(waSpark).toContainText('Zirve: 5 · 23 Kas');
  await expect(phSpark).toContainText('Zirve: 2 · 23 Kas');
  // One line vertex per day.
  const d = await waSpark.locator('svg path').nth(1).getAttribute('d');
  expect(d!.match(/[ML]/g)).toHaveLength(7);

  const box = (await waSpark.locator('svg').boundingBox())!;
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2);
  await expect(waSpark).toContainText('3 · 26 Kas');
  await expect(waSpark).not.toContainText('Zirve');
});
