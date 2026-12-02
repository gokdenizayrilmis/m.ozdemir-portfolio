import { expect, test, type Page } from '../support/test';
import { CONTENT, gotoAndSettle, stubLeadTracking } from '../support/helpers';

// Regression: P1 #3 (lead sourcePageSlug lost the locale prefix / was hardcoded "/")
// and P3 #23 (sendBeacon returning false silently dropped the lead).
// All lead requests are stubbed: these tests never write to the database.

async function clickFirstVisible(page: Page, selector: string) {
  const target = page.locator(selector).filter({ visible: true }).first();
  await target.scrollIntoViewIfNeeded();
  await target.click({ noWaitAfter: true });
}

const cases: { path: string; selector: string; type: 'WhatsAppClick' | 'PhoneClick' }[] = [
  { path: '/en', selector: 'section a[href*="wa.me"]', type: 'WhatsAppClick' },
  { path: '/ar', selector: '#iletisim a[href*="wa.me"]', type: 'WhatsAppClick' },
  { path: `/en/${CONTENT.treatmentSlug}`, selector: 'main a[href*="wa.me"]', type: 'WhatsAppClick' },
  { path: `/ar/blog/${CONTENT.blogSlug}`, selector: 'main a[href*="wa.me"]', type: 'WhatsAppClick' },
  { path: '/', selector: 'aside a[href*="wa.me"]', type: 'WhatsAppClick' },
];

for (const { path, selector, type } of cases) {
  test(`${path}: ${type} records the locale-prefixed source page`, async ({ page, context }) => {
    const leads = await stubLeadTracking(context);
    await gotoAndSettle(page, `${path}?utm_source=e2e-test&utm_campaign=regression`);
    await clickFirstVisible(page, selector);

    await expect.poll(async () => (await leads.all(page)).length).toBe(1);
    const [lead] = await leads.all(page);
    expect(lead.conversionType).toBe(type);
    expect(lead.sourcePageSlug).toBe(path);
    expect(lead.utmSource).toBe('e2e-test');
    expect(lead.via).toBe('beacon');
  });
}

test('a second click within the 5 s cooldown is not recorded again', async ({ page, context }) => {
  const leads = await stubLeadTracking(context);
  await gotoAndSettle(page, '/en');
  await clickFirstVisible(page, 'section a[href*="wa.me"]');
  await clickFirstVisible(page, 'section a[href*="wa.me"]');
  await page.waitForTimeout(800);
  expect(await leads.all(page)).toHaveLength(1);
});

test('falls back to fetch when sendBeacon refuses the request', async ({ page, context }) => {
  const leads = await stubLeadTracking(context, { beaconResult: false });
  await gotoAndSettle(page, '/en');
  await clickFirstVisible(page, 'section a[href*="wa.me"]');

  await expect.poll(async () => (await leads.all(page)).filter((l) => l.via === 'fetch').length).toBe(1);
  const fetched = (await leads.all(page)).find((l) => l.via === 'fetch')!;
  expect(fetched.sourcePageSlug).toBe('/en');
});

test('dataLayer receives the conversion event with the same source page', async ({ page, context }) => {
  await stubLeadTracking(context);
  await gotoAndSettle(page, `/ar/${CONTENT.treatmentSlug}`);
  await clickFirstVisible(page, 'main a[href*="wa.me"]');
  const events = await page.evaluate(() =>
    ((window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer || []).filter(
      (e) => e.event === 'whatsapp_conversion'
    )
  );
  expect(events).toHaveLength(1);
  expect(events[0].source_page).toBe(`/ar/${CONTENT.treatmentSlug}`);
});

// P3 #25: Google Ads click IDs and the external referrer are captured on the
// landing page and sent with the conversion, even after navigating away.
test('gclid and the external referrer travel with the conversion', async ({ page, context }) => {
  const leads = await stubLeadTracking(context);
  await page.goto('/en?gclid=EAIaIQobChMI_e2e-Test.1~x&utm_campaign=brand', {
    referer: 'https://www.google.com/search?q=private+query',
  });
  await page.waitForLoadState('networkidle');
  // Internal navigation must not drop or overwrite the landing attribution.
  await gotoAndSettle(page, `/en/${CONTENT.treatmentSlug}`);
  await clickFirstVisible(page, 'main a[href*="wa.me"]');

  await expect.poll(async () => (await leads.all(page)).length).toBe(1);
  const [lead] = await leads.all(page);
  expect(lead.gclid).toBe('EAIaIQobChMI_e2e-Test.1~x');
  expect(lead.utmCampaign).toBe('brand');
  expect(lead.referrer).toBe('https://www.google.com/search'); // query stripped
  expect(lead.gbraid).toBeUndefined();
});

test('a malformed gclid is ignored', async ({ page, context }) => {
  const leads = await stubLeadTracking(context);
  await gotoAndSettle(page, '/en?gclid=%3Cscript%3E');
  await clickFirstVisible(page, 'section a[href*="wa.me"]');
  await expect.poll(async () => (await leads.all(page)).length).toBe(1);
  expect((await leads.all(page))[0].gclid).toBeUndefined();
});
