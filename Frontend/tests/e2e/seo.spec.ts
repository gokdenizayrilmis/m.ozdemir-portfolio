import { ANALYTICS_URL, expect, test, type Page } from '../support/test';
import { CONTENT, LOCALES, gotoAndSettle, localized } from '../support/helpers';

type JsonLd = Record<string, unknown> & { '@type'?: string | string[] };

async function jsonLd(page: Page): Promise<JsonLd[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
      const parsed = JSON.parse(s.textContent || '[]');
      return Array.isArray(parsed) ? parsed : [parsed];
    })
  );
}
const isClinic = (s: JsonLd) => ([] as string[]).concat(s['@type'] ?? []).includes('MedicalClinic');

test.describe('Structured data (P1 #2, P2 duplicate clinic schema)', () => {
  const pages = [
    '/',
    '/en',
    '/ar',
    `/${CONTENT.treatmentSlug}`,
    `/ar/${CONTENT.treatmentSlug}`,
    `/en/blog/${CONTENT.blogSlug}`,
  ];

  for (const path of pages) {
    test(`${path}: exactly one clinic entity with hours and postal code from settings`, async ({ page }) => {
      await gotoAndSettle(page, path);
      const clinics = (await jsonLd(page)).filter(isClinic);
      expect(clinics).toHaveLength(1);

      const clinic = clinics[0] as {
        openingHoursSpecification: { opens: string; closes: string; dayOfWeek: string[] }[];
        address: { postalCode?: string; streetAddress: string };
        medicalSpecialty: unknown;
      };
      expect(clinic.medicalSpecialty).toBe('https://schema.org/Dermatology');
      const [hours] = clinic.openingHoursSpecification;
      expect(hours.opens).toMatch(/^\d{2}:\d{2}$/);
      expect(hours.closes).toMatch(/^\d{2}:\d{2}$/);
      if (clinic.address.postalCode) {
        expect(clinic.address.streetAddress).toContain(clinic.address.postalCode);
      }
    });
  }

  test('clinic hours match the canonical (TR) working hours shown in the footer', async ({ page }) => {
    await gotoAndSettle(page, '/');
    const footerRange = await page
      .locator('footer')
      .innerText()
      .then((t) => t.match(/(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})/));
    expect(footerRange).not.toBeNull();
    const pad = (v: string) => v.replace('.', ':').padStart(5, '0');

    for (const locale of LOCALES) {
      await gotoAndSettle(page, localized('/', locale));
      const clinic = (await jsonLd(page)).find(isClinic) as {
        openingHoursSpecification: { opens: string; closes: string }[];
      };
      expect(clinic.openingHoursSpecification[0].opens, locale).toBe(pad(footerRange![1]));
      expect(clinic.openingHoursSpecification[0].closes, locale).toBe(pad(footerRange![2]));
    }
  });

  test('JSON-LD payload cannot break out of its <script> tag', async ({ page }) => {
    await gotoAndSettle(page, `/${CONTENT.treatmentSlug}`);
    const raw = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent || '')
    );
    for (const text of raw) expect(text).not.toMatch(/<\/?script/i);
  });
});

test.describe('Titles and social tags (P2)', () => {
  const pages = [
    '/',
    '/en',
    '/ar/blog',
    `/kategori/${CONTENT.categorySlug}`,
    `/${CONTENT.treatmentSlug}`,
    `/en/blog/${CONTENT.blogSlug}`,
    '/kvkk',
  ];
  for (const path of pages) {
    test(`${path}: brand once in <title>, OpenGraph + Twitter present`, async ({ page }) => {
      await gotoAndSettle(page, path);
      const title = await page.title();
      const brandCount = (title.match(/Mustafa Özdemir|مصطفى أوزدمير/g) || []).length;
      expect(brandCount, title).toBe(1);

      const meta = (sel: string) => page.locator(sel).first().getAttribute('content');
      expect(await meta('meta[property="og:title"]')).toBeTruthy();
      expect(await meta('meta[property="og:locale"]')).toMatch(/^(tr_TR|en_US|ar_SA)$/);
      const ogUrl = await meta('meta[property="og:url"]');
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(ogUrl).toBe(canonical);
      expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');

      // Every page has a share image; pages without their own use the clinic photo.
      const ogImage = await meta('meta[property="og:image"]');
      expect(ogImage).toMatch(/^https?:\/\//);
      expect(await meta('meta[name="twitter:image"]')).toBe(ogImage);
      const hasOwnImage = path.includes(CONTENT.treatmentSlug) || path.includes('/blog/');
      if (hasOwnImage) {
        expect(ogImage).not.toContain('/corporate/og-default.jpg');
      } else {
        expect(ogImage).toMatch(/\/corporate\/og-default\.jpg$/);
        expect(await meta('meta[property="og:image:width"]')).toBe('1200');
        expect(await meta('meta[property="og:image:height"]')).toBe('630');
      }
    });
  }

  test('default share image is served and small enough for WhatsApp previews', async ({ request }) => {
    const res = await request.get('/corporate/og-default.jpg');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/jpeg');
    expect((await res.body()).length).toBeLessThan(300 * 1024);
  });

  for (const locale of LOCALES) {
    test(`home ${locale}: meta description ≤ 160 characters`, async ({ page }) => {
      await gotoAndSettle(page, localized('/', locale));
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description!.length).toBeLessThanOrEqual(160);
    });
  }
});

test.describe('Localized 404 page (P2)', () => {
  const cases: [string, string, 'ltr' | 'rtl'][] = [
    ['/olmayan-sayfa', 'tr', 'ltr'],
    ['/en/missing-page', 'en', 'ltr'],
    ['/ar/a/b/c', 'ar', 'rtl'],
    ['/kategori/yok', 'tr', 'ltr'],
    ['/blog/yok', 'tr', 'ltr'],
  ];
  for (const [path, lang, dir] of cases) {
    test(`${path} → 404 inside the site layout`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'load' });
      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('html')).toHaveAttribute('dir', dir);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('header')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    });
  }
});

test.describe('HTTP behaviour (P3)', () => {
  test('uppercase paths 308-redirect to lowercase, query preserved', async ({ request }) => {
    const res = await request.get('/kategori/DERMATOLOJI?utm_source=x', { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()['location']).toMatch(/\/kategori\/dermatoloji\?utm_source=x$/);
  });

  test('percent-encoded paths are not redirected', async ({ request }) => {
    const res = await request.get('/%C3%A7ok', { maxRedirects: 0 });
    expect(res.status()).not.toBe(308);
  });

  test('/favicon.ico is served', async ({ request }) => {
    const res = await request.get('/favicon.ico');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/');
  });

  test('/api/revalidate: 400 for malformed/missing body, 401 for wrong secret', async ({ request }) => {
    const bad = await request.post('/api/revalidate', {
      headers: { 'content-type': 'application/json' },
      data: '{bad',
    });
    expect(bad.status()).toBe(400);
    const empty = await request.post('/api/revalidate');
    expect(empty.status()).toBe(400);
    const wrong = await request.post('/api/revalidate', { data: { secret: 'nope', paths: ['/'] } });
    expect(wrong.status()).toBe(401);
  });

  test('analytics hits never leave the browser during e2e runs', async ({ page, blockAnalytics }) => {
    const reached: string[] = [];
    page.on('requestfinished', (r) => {
      if (ANALYTICS_URL.test(r.url())) reached.push(r.url());
    });
    await gotoAndSettle(page, '/');

    // Whatever the server renders (GA is enabled on a reused dev server),
    // a direct hit attempt is cut off by the shared fixture.
    const sent = await page.evaluate(() =>
      fetch('https://www.google-analytics.com/g/collect?v=2&tid=G-E2ETEST', { mode: 'no-cors' })
        .then(() => true)
        .catch(() => false),
    );
    expect(sent).toBe(false);
    expect(blockAnalytics.some((u) => u.includes('G-E2ETEST'))).toBe(true);
    expect(reached).toEqual([]);
  });
});
