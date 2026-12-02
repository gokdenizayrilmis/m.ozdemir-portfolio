import { expect, test } from '../../support/test';
import { CONTENT, LOCALES, gotoAndSettle, horizontalOverflow, localized, stubLeadTracking } from '../../support/helpers';

// Runs on the mobile-webkit project (iPhone 15, WebKit).

for (const locale of LOCALES) {
  test(`${locale}: header fits, sticky bar visible, no page overflow`, async ({ page }) => {
    await gotoAndSettle(page, localized('/', locale));
    expect(await horizontalOverflow(page)).toEqual([]);
    await expect(page.locator('button[aria-controls="mobile-menu"]')).toBeInViewport({ ratio: 1 });
    const width = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('sticky bar WhatsApp click records a lead with the locale-prefixed page (WebKit)', async ({ page, context }) => {
  const leads = await stubLeadTracking(context);
  const path = `/ar/${CONTENT.treatmentSlug}`;
  await gotoAndSettle(page, `${path}?utm_source=e2e-test`);
  await page.locator('aside a[href*="wa.me"]').filter({ visible: true }).first().click({ noWaitAfter: true });
  await expect.poll(async () => (await leads.all(page)).length).toBe(1);
  const [lead] = await leads.all(page);
  expect(lead.conversionType).toBe('WhatsAppClick');
  expect(lead.sourcePageSlug).toBe(path);
});

test('mobile menu opens, offers language links and closes', async ({ page }) => {
  await gotoAndSettle(page, '/en');
  await page.locator('button[aria-controls="mobile-menu"]').click();
  const menu = page.locator('#mobile-menu');
  await expect(menu).toBeVisible();
  await expect(menu.locator('a[hreflang="ar"]')).toBeVisible();
  await page.locator('button[aria-controls="mobile-menu"]').click();
  await expect(menu).toHaveCount(0);
});
