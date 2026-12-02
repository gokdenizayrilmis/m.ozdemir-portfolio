import { expect, test } from '@playwright/test';
import { fixtures, mockAdminApi } from '../support/admin-mock';

// Regression: P1 #4 (admin showed placeholder data when the API failed —
// saving settings would overwrite the real ones) and P1 #5 (dashboard showed
// silent zeros on API errors).

test('treatments: API failure shows an error with retry, no placeholder rows, create disabled', async ({ page, context }) => {
  const api = await mockAdminApi(context, { failing: ['/treatments'] });
  await page.goto('/admin/treatments');
  await expect(page.getByRole('alert').filter({ hasText: 'Tedaviler yüklenemedi' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tekrar Dene' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Yeni Tedavi Ekle/ })).toBeDisabled();
  await expect(page.locator('table')).toHaveCount(0);
  expect(api.writes).toEqual([]);
});

test('treatments: category failure alone also blocks editing', async ({ page, context }) => {
  await mockAdminApi(context, { failing: ['/categories'] });
  await page.goto('/admin/treatments');
  await expect(page.getByRole('alert').filter({ hasText: 'Tedaviler yüklenemedi' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Yeni Tedavi Ekle/ })).toBeDisabled();
});

test('treatments: retry recovers once the API is back', async ({ page, context }) => {
  let healthy = false;
  await mockAdminApi(context, {
    handlers: {
      '/treatments': (route) =>
        route.fulfill(
          healthy
            ? {
                contentType: 'application/json',
                body: JSON.stringify({ isSuccess: true, message: '', errors: [], data: fixtures.treatments }),
              }
            : {
                status: 500,
                contentType: 'application/json',
                body: JSON.stringify({ isSuccess: false, message: 'mock', errors: ['ServerError'] }),
              }
        ),
    },
  });
  await page.goto('/admin/treatments');
  await expect(page.getByRole('alert').filter({ hasText: 'Tedaviler yüklenemedi' })).toBeVisible();
  healthy = true;
  await page.getByRole('button', { name: 'Tekrar Dene' }).click();
  await expect(page.locator('table tbody tr')).toHaveCount(fixtures.treatments.length);
  await expect(page.getByRole('button', { name: /Yeni Tedavi Ekle/ })).toBeEnabled();
});

test('blogs: API failure shows an error, not an empty list', async ({ page, context }) => {
  await mockAdminApi(context, { failing: ['/blogs'] });
  await page.goto('/admin/blogs');
  await expect(page.getByRole('alert').filter({ hasText: 'Makaleler yüklenemedi' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Yeni Makale Ekle/ })).toBeDisabled();
});

test('settings: API failure never renders the form (no way to save placeholder values)', async ({ page, context }) => {
  const api = await mockAdminApi(context, { failing: ['/settings'] });
  await page.goto('/admin/settings');
  await expect(page.getByRole('alert').filter({ hasText: 'Klinik ayarları yüklenemedi' })).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Kaydet/ })).toHaveCount(0);
  expect(api.writes).toEqual([]);
});

test('dashboard: summary and table failures show errors instead of zeros', async ({ page, context }) => {
  await mockAdminApi(context, { failing: ['/leads/summary', '/leads'] });
  await page.goto('/admin');
  await expect(page.getByRole('alert').filter({ hasText: 'Dönüşüm özeti yüklenemedi' })).toBeVisible();
  await expect(page.getByRole('alert').filter({ hasText: 'Dönüşüm kayıtları yüklenemedi' })).toBeVisible();
  const zeroValues = await page.evaluate(
    () => [...document.querySelectorAll('main *')].filter((e) => e.childElementCount === 0 && e.textContent?.trim() === '0').length
  );
  expect(zeroValues).toBe(0);
});
