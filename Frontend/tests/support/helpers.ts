import path from 'node:path';
import type { BrowserContext, Page } from '@playwright/test';

// Tests run from the Frontend directory (playwright.config.ts lives there).
const AXE_PATH = path.resolve('node_modules/axe-core/axe.min.js');

/** Real content in the local database that the public tests rely on. */
export const CONTENT = {
  treatmentSlug: 'lazerle-leke-tedavisi',
  categorySlug: 'lazer',
  blogSlug: 'benlerde-hangi-degisiklikler-ciddiye-alinmali-abcde-kurali',
} as const;

export const LOCALES = ['tr', 'en', 'ar'] as const;
export type TestLocale = (typeof LOCALES)[number];

/** `/x` → `/x` (tr), `/en/x`, `/ar/x`; home stays `/`, `/en`, `/ar`. */
export function localized(path: string, locale: TestLocale): string {
  if (locale === 'tr') return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** Waits for the page and lets lazy client components hydrate. */
export async function gotoAndSettle(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  return response;
}

/** Elements inside `scope` whose box leaves the viewport horizontally. */
export async function horizontalOverflow(page: Page, scope = 'header') {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return ['<missing scope>'];
    return [...root.querySelectorAll<HTMLElement>('*')]
      .filter((e) => e.offsetParent !== null && e.getBoundingClientRect().width > 0)
      .filter((e) => {
        const b = e.getBoundingClientRect();
        return b.right > window.innerWidth + 0.5 || b.left < -0.5;
      })
      .map((e) => `${e.tagName}.${e.getAttribute('aria-label') || e.textContent?.trim().slice(0, 20)}`);
  }, scope);
}

export interface RecordedLead {
  conversionType: string;
  sourcePageSlug: string;
  utmSource?: string;
  utmCampaign?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  referrer?: string;
  via: 'beacon' | 'fetch';
}

/**
 * Stubs lead tracking so tests never create records:
 * - navigator.sendBeacon is replaced (records the payload, returns `beaconResult`)
 * - fetch fallback requests to /api/leads/track-click are fulfilled locally
 * - WhatsApp / tel navigations are blocked.
 */
export async function stubLeadTracking(
  context: BrowserContext,
  { beaconResult = true }: { beaconResult?: boolean } = {}
) {
  await context.addInitScript((result) => {
    const w = window as unknown as { __beacons: unknown[] };
    w.__beacons = [];
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      if (String(url).includes('/api/leads/track-click') && data instanceof Blob) {
        data.text().then((t) => w.__beacons.push(JSON.parse(t)));
      }
      return result;
    };
  }, beaconResult);

  const fetched: RecordedLead[] = [];
  await context.route(/\/api\/leads\/track-click/, async (route) => {
    const body = route.request().postDataJSON();
    fetched.push({ ...body, via: 'fetch' });
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ isSuccess: true, message: 'mock', errors: [] }),
    });
  });
  await context.route(/wa\.me|api\.whatsapp\.com|web\.whatsapp\.com/, (route) => route.abort());

  return {
    async all(page: Page): Promise<RecordedLead[]> {
      const beacons = await page.evaluate(
        () => (window as unknown as { __beacons: RecordedLead[] }).__beacons
      );
      return [...beacons.map((b) => ({ ...b, via: 'beacon' as const })), ...fetched];
    },
  };
}

/** Runs axe-core (local package) on the current page. */
export async function runAxe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: Document, opts: object) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const r = await axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    });
    return r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
    }));
  });
}

/** Scrolls through the page so lazy sections render before a scan. */
export async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 800) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}
