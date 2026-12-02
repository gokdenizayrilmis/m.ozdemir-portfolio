import { expect, test } from '@playwright/test';
import { CONTENT, gotoAndSettle, scrollThrough } from '../support/helpers';

// Regression: P2 images (no next/image, oversized files) and the 1.2 MB
// clinic tour video autoplaying without a poster; P3 #18 gallery swipe.

test('home images load through next/image and none are broken', async ({ page }) => {
  await gotoAndSettle(page, '/');
  await scrollThrough(page);
  const result = await page.evaluate(() => {
    const imgs = [...document.images].filter((i) => i.getBoundingClientRect().width > 0);
    return {
      total: imgs.length,
      optimized: imgs.filter((i) => i.src.includes('/_next/image')).length,
      broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    };
  });
  expect(result.broken).toEqual([]);
  // Everything except the small header logo goes through the optimizer.
  expect(result.optimized).toBeGreaterThanOrEqual(result.total - 1);
});

for (const path of [`/${CONTENT.treatmentSlug}`, `/en/blog/${CONTENT.blogSlug}`]) {
  test(`${path}: cover image is optimized and eagerly loaded`, async ({ page }) => {
    await gotoAndSettle(page, path);
    const cover = page.locator('main img[src*="/_next/image"]').first();
    await expect(cover).toBeVisible();
    await expect(cover).not.toHaveAttribute('loading', 'lazy');
    expect(await cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  });
}

test('tour video: poster, not downloaded until visible, plays when scrolled into view', async ({ page }) => {
  const mp4Requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('.mp4')) mp4Requests.push(r.url());
  });
  await gotoAndSettle(page, '/');
  const video = page.locator('#klinik-galeri video');
  await expect(video).toHaveAttribute('poster', /clinic-tour-poster\.jpg$/);
  await expect(video).toHaveAttribute('preload', 'none');
  await page.waitForTimeout(1500);
  expect(mp4Requests).toEqual([]);

  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused), { timeout: 15_000 }).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('tour video does not autoplay and the WhatsApp ping animation stops', async ({ page }) => {
    await gotoAndSettle(page, '/');
    const video = page.locator('#klinik-galeri video');
    await video.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    const ping = await page.evaluate(() => {
      const el = document.querySelector('aside .animate-ping');
      return el ? getComputedStyle(el).animationName : 'none';
    });
    expect(ping).toBe('none');
  });
});

test('gallery lightbox: horizontal swipe changes the item, small moves do not', async ({ page }) => {
  await gotoAndSettle(page, '/');
  const gallery = page.locator('#klinik-galeri');
  await gallery.scrollIntoViewIfNeeded();
  await gallery.locator('button:has(img)').first().click();
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();

  const counter = async () => (await dialog.innerText()).match(/(\d+)\s*\/\s*\d+/)?.[1];
  const area = dialog.locator('div[dir="ltr"]').first();
  const swipe = (fromX: number, toX: number) =>
    area.evaluate(
      (el, [a, b]) => {
        const r = el.getBoundingClientRect();
        const y = r.top + r.height / 2;
        const touch = (x: number) => new Touch({ identifier: 1, target: el, clientX: r.left + x, clientY: y });
        el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [touch(a)], changedTouches: [touch(a)] }));
        el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [touch(b)] }));
      },
      [fromX, toX]
    );

  const start = Number(await counter());
  await swipe(300, 100);
  await expect.poll(counter).toBe(String(start + 1));
  await swipe(100, 300);
  await expect.poll(counter).toBe(String(start));
  await swipe(200, 180);
  await page.waitForTimeout(300);
  expect(await counter()).toBe(String(start));
});
