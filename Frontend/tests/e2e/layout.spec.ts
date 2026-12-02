import { expect, test } from '@playwright/test';
import { CONTENT, LOCALES, gotoAndSettle, horizontalOverflow, localized } from '../support/helpers';

// Regression: P1 #1 (mobile header overflow ≤360px, AR clipped on the left)
// and P2 (desktop header overflow at 1024–1067px, dropdown off-screen at 1024px).

test.describe('Header fits the viewport', () => {
  for (const locale of LOCALES) {
    for (const width of [320, 360, 399, 430]) {
      test(`mobile ${locale} @ ${width}px: no header overflow, menu button visible`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await gotoAndSettle(page, localized('/', locale));

        expect(await horizontalOverflow(page)).toEqual([]);
        const menuButton = page.locator('button[aria-controls="mobile-menu"]');
        await expect(menuButton).toBeInViewport({ ratio: 1 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      });
    }

    for (const width of [1024, 1040, 1068, 1280]) {
      test(`desktop ${locale} @ ${width}px: nav and dropdown panels stay on screen`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await gotoAndSettle(page, localized(`/kategori/${CONTENT.categorySlug}`, locale));

        expect(await horizontalOverflow(page)).toEqual([]);

        const branches = page.locator('header nav > div.relative');
        const count = await branches.count();
        expect(count).toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
          await branches.nth(i).hover();
          // Scoped to the hovered branch: the previous panel may still be animating out.
          const panel = branches.nth(i).locator('[id^="nav-panel-"]');
          await expect(panel).toBeVisible();
          const box = await panel.boundingBox();
          expect(box, `panel #${i}`).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(width);
        }
      });
    }
  }
});
