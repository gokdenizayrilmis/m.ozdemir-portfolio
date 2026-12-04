/**
 * One delivery channel per page for analytics events, so a conversion is never counted twice.
 *
 * - GTM configured: events go to `dataLayer` only; the GTM container decides which tags
 *   (GA4, Google Ads) receive them.
 * - Only GA4 configured: events go through `gtag('event')` only.
 * - No consent / no tag: events are only queued in the page's local `dataLayer` array;
 *   nothing is sent to Google.
 *
 * AnalyticsScripts sets the channel when it injects the tags (after consent).
 */
export type AnalyticsChannel = 'gtm' | 'gtag';

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/;
const GA4_ID_PATTERN = /^G-[A-Z0-9]+$/;

/** Validated tag IDs from the CMS, or nothing when analytics is switched off for the environment. */
export function resolveTrackingIds(gtmId?: string | null, ga4Id?: string | null) {
  // NEXT_PUBLIC_DISABLE_ANALYTICS=true (the e2e web server sets it) turns every tag off.
  // IDs are interpolated into inline scripts, so they must match the official formats.
  const enabled = process.env.NEXT_PUBLIC_DISABLE_ANALYTICS !== 'true';
  const gtm = gtmId?.trim();
  const ga4 = ga4Id?.trim();
  return {
    gtmId: enabled && gtm && GTM_ID_PATTERN.test(gtm) ? gtm : undefined,
    ga4Id: enabled && ga4 && GA4_ID_PATTERN.test(ga4) ? ga4 : undefined,
  };
}

/** Whether any Google tag can run, i.e. whether there is anything to ask cookie consent for. */
export function hasTrackingTags(gtmId?: string | null, ga4Id?: string | null): boolean {
  const ids = resolveTrackingIds(gtmId, ga4Id);
  return Boolean(ids.gtmId || ids.ga4Id);
}

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

let activeChannel: AnalyticsChannel | null = null;
let ga4MeasurementId: string | null = null;

export function setAnalyticsChannel(
  channel: AnalyticsChannel | null,
  ga4Id: string | null = null
): void {
  activeChannel = channel;
  ga4MeasurementId = ga4Id;
}

export function getAnalyticsChannel(): AnalyticsChannel | null {
  return activeChannel;
}

export function sendAnalyticsEvent(
  eventName: string,
  params: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  const win = window as AnalyticsWindow;

  if (activeChannel === 'gtag' && typeof win.gtag === 'function') {
    win.gtag('event', eventName, {
      ...params,
      ...(ga4MeasurementId ? { send_to: ga4MeasurementId } : {}),
    });
    return;
  }

  win.dataLayer = win.dataLayer || [];
  win.dataLayer.push({ event: eventName, ...params });
}
