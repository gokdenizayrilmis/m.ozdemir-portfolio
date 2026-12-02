import { expect, test } from '@playwright/test';
import { mockAdminApi, stubConfirm } from '../support/admin-mock';

// Regression: P2 admin modals discarded unsaved changes on Escape/backdrop,
// plus the overlay not covering the admin sidebar.

for (const { path, name } of [
  { path: '/admin/treatments', name: 'treatment' },
  { path: '/admin/blogs', name: 'blog' },
]) {
  test.describe(`${name} form modal`, () => {
    test('pristine modal closes on Escape without a prompt', async ({ page, context }) => {
      await mockAdminApi(context);
      const confirm = await stubConfirm(context);
      await page.goto(path);
      await page.locator('table tbody tr').first().getByRole('button').first().click();
      const dialog = page.locator('[role="dialog"][aria-modal="true"]');
      await expect(dialog).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      expect(await confirm.count(page)).toBe(0);
    });

    test('unsaved changes are protected on every close path', async ({ page, context }) => {
      const api = await mockAdminApi(context);
      const confirm = await stubConfirm(context);
      await page.goto(path);
      await page.locator('table tbody tr').first().getByRole('button').first().click();
      const dialog = page.locator('[role="dialog"][aria-modal="true"]');
      await expect(dialog).toBeVisible();

      const field = dialog.locator('input[type="text"], textarea').first();
      await field.click();
      await page.keyboard.type(' (düzenlendi)');

      // Escape → prompt, "cancel" keeps the modal
      await confirm.answer(page, false);
      await page.keyboard.press('Escape');
      expect(await confirm.count(page)).toBe(1);
      await expect(dialog).toBeVisible();

      // Backdrop click (top-left corner, over the sidebar area) → prompt
      await confirm.reset(page);
      await page.mouse.click(8, 8);
      expect(await confirm.count(page)).toBe(1);
      await expect(dialog).toBeVisible();

      // Drag-selecting text out of the field onto the backdrop → no prompt, no close
      await confirm.reset(page);
      const box = (await field.boundingBox())!;
      await page.mouse.move(box.x + 10, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(8, 8, { steps: 5 });
      await page.mouse.up();
      expect(await confirm.count(page)).toBe(0);
      await expect(dialog).toBeVisible();

      // Cancel button → prompt; accepting closes
      await confirm.reset(page);
      await confirm.answer(page, true);
      await dialog.getByRole('button', { name: 'İptal' }).click();
      expect(await confirm.count(page)).toBe(1);
      await expect(dialog).toHaveCount(0);

      expect(api.writes).toEqual([]);
    });

    test('overlay covers the admin sidebar', async ({ page, context }) => {
      await mockAdminApi(context);
      await page.goto(path);
      await page.locator('table tbody tr').first().getByRole('button').first().click();
      await expect(page.locator('[role="dialog"][aria-modal="true"]')).toBeVisible();
      const topElement = await page.evaluate(() => document.elementFromPoint(8, 8)?.getAttribute('role'));
      expect(topElement).toBe('dialog');
    });
  });
}
