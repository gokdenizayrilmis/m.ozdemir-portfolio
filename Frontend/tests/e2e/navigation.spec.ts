import { expect, test } from '@playwright/test';
import { CONTENT, gotoAndSettle } from '../support/helpers';

// Regression: P2 keyboard-inaccessible dropdowns, P3 #16/#17 mobile menu,
// P3 #28 skip link.

test.describe('Desktop category dropdowns (keyboard)', () => {
  test('focus opens, Tab enters the panel, Escape closes and returns focus', async ({ page }) => {
    await gotoAndSettle(page, `/kategori/${CONTENT.categorySlug}`);
    const trigger = page.locator('header nav > div.relative > a').first();
    const panel = page.locator('header nav [id^="nav-panel-"]');

    await trigger.focus();
    await expect(panel).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[id^="nav-panel-"]'))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
    // Focus returning to the trigger must not reopen the panel.
    await page.waitForTimeout(300);
    await expect(panel).toHaveCount(0);
  });

  test('focus leaving the branch closes its panel', async ({ page }) => {
    await gotoAndSettle(page, `/kategori/${CONTENT.categorySlug}`);
    const triggers = page.locator('header nav > div.relative > a');
    await triggers.nth(0).focus();
    await expect(page.locator('header nav [id^="nav-panel-"]')).toHaveCount(1);
    await triggers.nth(1).focus();
    const panels = page.locator('header nav [id^="nav-panel-"]');
    await expect(panels).toHaveCount(1);
    await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('Mobile menu', () => {
  test.use({ viewport: { width: 390, height: 664 } });

  test('locks background scroll, stays above the sticky bar, closes on Escape', async ({ page }) => {
    await gotoAndSettle(page, '/ar');
    const button = page.locator('button[aria-controls="mobile-menu"]');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();

    // Bottom of the menu is above the sticky contact bar.
    const menuBox = await menu.boundingBox();
    const barTop = await page.evaluate(() => {
      const bar = [...document.querySelectorAll('aside')].find(
        (a) => getComputedStyle(a).position === 'fixed' && a.getBoundingClientRect().bottom >= window.innerHeight - 1
      );
      return bar?.getBoundingClientRect().top ?? window.innerHeight;
    });
    expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(barTop + 1);

    // A real wheel scroll outside the menu does not move the page.
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(200, 630);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);

    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });
});

test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
  await gotoAndSettle(page, '/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'İçeriğe atla' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});
