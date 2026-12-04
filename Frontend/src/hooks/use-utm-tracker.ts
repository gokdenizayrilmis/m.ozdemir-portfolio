'use client';

import { useEffect, useCallback } from 'react';
import { UtmData } from '@/types';
import { leadService } from '@/services';
import { sendAnalyticsEvent } from '@/utils/analytics';

const STORAGE_KEY = 'clinic_utm_data';
const CLICK_COOLDOWN_MS = 5000;
const recentClickTimestamps = new Map<string, number>();

const CLICK_ID_PATTERN = /^[A-Za-z0-9_\-.~]{1,300}$/;

// The API rejects (400) UTM values longer than 150 characters, which would drop the whole
// click record, so long values are truncated instead.
const MAX_UTM_LENGTH = 150;
const MAX_SOURCE_PAGE_LENGTH = 200;

function utmParam(params: URLSearchParams, name: string): string | undefined {
  const value = params.get(name)?.trim();
  return value ? value.slice(0, MAX_UTM_LENGTH) : undefined;
}

function clickId(params: URLSearchParams, name: string): string | undefined {
  const value = params.get(name)?.trim();
  return value && CLICK_ID_PATTERN.test(value) ? value : undefined;
}

/** External referrer without query/fragment (they can carry personal data). */
function externalReferrer(): string | undefined {
  try {
    if (!document.referrer) return undefined;
    const ref = new URL(document.referrer);
    if (ref.origin === window.location.origin) return undefined;
    return `${ref.origin}${ref.pathname}`.slice(0, 500);
  } catch {
    return undefined;
  }
}

export function initializeUtmTracking(): void {
  if (typeof window === 'undefined') return;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const utmSource = utmParam(urlParams, 'utm_source');
    const utmMedium = utmParam(urlParams, 'utm_medium');
    const utmCampaign = utmParam(urlParams, 'utm_campaign');
    const gclid = clickId(urlParams, 'gclid');
    const gbraid = clickId(urlParams, 'gbraid');
    const wbraid = clickId(urlParams, 'wbraid');
    const referrer = externalReferrer();

    const stored = getStoredUtmData();
    const hasCampaign = Boolean(utmSource || utmMedium || utmCampaign || gclid || gbraid || wbraid);

    // A new campaign landing replaces the previous attribution; otherwise
    // only the first external referrer of the session is kept.
    const next: UtmData = hasCampaign
      ? { utmSource, utmMedium, utmCampaign, gclid, gbraid, wbraid, referrer: referrer ?? stored.referrer }
      : { ...stored, referrer: stored.referrer ?? referrer };

    if (JSON.stringify(next) !== JSON.stringify(stored)) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // SessionStorage might fail in strict private modes; gracefully ignore.
  }
}

export function getStoredUtmData(): UtmData {
  if (typeof window === 'undefined') return {};

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmData) : {};
  } catch {
    return {};
  }
}

/**
 * Records a WhatsApp / phone conversion. The source page is always the real
 * browser path (e.g. `/en/blog/x`) so leads can be attributed per locale.
 */
export function trackConversionClick(
  conversionType: 'WhatsAppClick' | 'PhoneClick'
): void {
  if (typeof window === 'undefined') return;

  const currentPath = (window.location.pathname || '/').slice(0, MAX_SOURCE_PAGE_LENGTH);
  const throttleKey = `${conversionType}:${currentPath}`;
  const now = Date.now();
  const lastTrackedAt = recentClickTimestamps.get(throttleKey) ?? 0;

  if (now - lastTrackedAt < CLICK_COOLDOWN_MS) {
    return;
  }
  recentClickTimestamps.set(throttleKey, now);

  const stored = getStoredUtmData();
  // Values stored before truncation existed are cut here as well.
  const utm: UtmData = {
    ...stored,
    utmSource: stored.utmSource?.slice(0, MAX_UTM_LENGTH),
    utmMedium: stored.utmMedium?.slice(0, MAX_UTM_LENGTH),
    utmCampaign: stored.utmCampaign?.slice(0, MAX_UTM_LENGTH),
  };

  try {
    // 1. Conversion event for Google Ads / GA4 through exactly one channel (GTM dataLayer
    //    or gtag, never both). Nothing reaches Google until the visitor accepts cookies.
    sendAnalyticsEvent(
      conversionType === 'WhatsAppClick' ? 'whatsapp_conversion' : 'phone_conversion',
      {
        conversion_type: conversionType,
        source_page: currentPath,
        utm_source: utm.utmSource || 'direct',
        utm_medium: utm.utmMedium || 'none',
        utm_campaign: utm.utmCampaign || 'organic',
      }
    );

    // 2. Non-blocking micro-conversion tracking via central leadService
    void leadService.trackClick({
      conversionType,
      sourcePageSlug: currentPath,
      utmSource: utm.utmSource,
      utmMedium: utm.utmMedium,
      utmCampaign: utm.utmCampaign,
      gclid: utm.gclid,
      gbraid: utm.gbraid,
      wbraid: utm.wbraid,
      referrer: utm.referrer,
    });
  } catch {
    // Non-blocking catch
  }
}

export function useUtmTracker() {
  useEffect(() => {
    initializeUtmTracking();
  }, []);

  const trackClick = useCallback(
    (conversionType: 'WhatsAppClick' | 'PhoneClick') => {
      trackConversionClick(conversionType);
    },
    []
  );

  return {
    getUtmData: getStoredUtmData,
    trackClick,
  };
}

