import { expect, test, type Page } from '@playwright/test';
import { CONTENT, gotoAndSettle, runAxe, scrollThrough } from '../support/helpers';

// Regression: axe-core baseline (2026-12-02) had 99 violation nodes
// (color-contrast, html-has-lang, landmark-one-main, region, heading-order).
// Every scan below must stay at zero violations.

const scans: { name: string; path: string; viewport?: { width: number; height: number }; before?: (page: Page) => Promise<void> }[] = [
  { name: 'home tr', path: '/' },
  { name: 'home en', path: '/en' },
  { name: 'home ar', path: '/ar' },
  { name: 'home mobile', path: '/', viewport: { width: 390, height: 844 } },
  {
    name: 'mobile menu open',
    path: '/',
    viewport: { width: 390, height: 844 },
    before: async (page) => {
      await page.locator('button[aria-controls="mobile-menu"]').click();
      await expect(page.locator('#mobile-menu')).toBeVisible();
    },
  },
  { name: 'treatment tr', path: `/${CONTENT.treatmentSlug}` },
  { name: 'treatment ar', path: `/ar/${CONTENT.treatmentSlug}` },
  { name: 'category', path: `/kategori/${CONTENT.categorySlug}` },
  { name: 'blog list', path: '/blog' },
  { name: 'blog post en', path: `/en/blog/${CONTENT.blogSlug}` },
  { name: 'kvkk', path: '/kvkk' },
  { name: '404', path: '/olmayan-sayfa' },
  {
    name: 'gallery dialog',
    path: '/',
    before: async (page) => {
      const gallery = page.locator('#klinik-galeri');
      await gallery.scrollIntoViewIfNeeded();
      await gallery.locator('button:has(img)').first().click();
      await expect(page.locator('dialog[open]')).toBeVisible();
    },
  },
  {
    name: 'desktop dropdown open',
    path: `/kategori/${CONTENT.categorySlug}`,
    before: async (page) => {
      await page.locator('header nav > div.relative').first().hover();
      await expect(page.locator('header nav [id^="nav-panel-"]')).toBeVisible();
    },
  },
  { name: 'admin login', path: '/admin/login' },
];

for (const scan of scans) {
  test(`axe: ${scan.name} has no violations`, async ({ page }) => {
    if (scan.viewport) await page.setViewportSize(scan.viewport);
    await gotoAndSettle(page, scan.path);
    await scrollThrough(page);
    if (scan.before) await scan.before(page);
    const violations = await runAxe(page);
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
}

test('home page has exactly one h1 (gallery dialog title is h2)', async ({ page }) => {
  await gotoAndSettle(page, '/');
  await expect(page.locator('h1')).toHaveCount(1);
});
