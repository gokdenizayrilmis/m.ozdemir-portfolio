'use client';

import { useEffect, useState } from 'react';

/**
 * Cookie consent (KVKK + Google Consent Mode v2, "basic" mode).
 * No Google tag (GTM / GA4 / Ads) is loaded before the visitor makes a choice; once loaded,
 * every category the visitor did not grant is sent as `denied`.
 */
export interface ConsentState {
  version: 1;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export type ConsentChoice = Pick<ConsentState, 'analytics' | 'marketing'>;

const STORAGE_KEY = 'clinic_cookie_consent';
const CHANGE_EVENT = 'clinic:cookie-consent-change';
const OPEN_PREFERENCES_EVENT = 'clinic:open-cookie-preferences';

type GtagFn = (...args: unknown[]) => void;

export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (parsed?.version !== 1) return null;
    return {
      version: 1,
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
      updatedAt: String(parsed.updatedAt ?? ''),
    };
  } catch {
    return null;
  }
}

/** Google Consent Mode v2 signals for a stored choice. */
export function toGoogleConsent(
  choice: ConsentChoice
): Record<string, 'granted' | 'denied'> {
  const ads = choice.marketing ? 'granted' : 'denied';
  return {
    analytics_storage: choice.analytics ? 'granted' : 'denied',
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  };
}

export function saveConsent(choice: ConsentChoice): ConsentState {
  const state: ConsentState = {
    version: 1,
    analytics: choice.analytics,
    marketing: choice.marketing,
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked (strict private mode); the choice still applies to this page.
  }

  // Tags that are already running get the new decision immediately (e.g. a revoked consent).
  const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
  if (typeof gtag === 'function') {
    gtag('consent', 'update', toGoogleConsent(state));
  }

  window.dispatchEvent(new CustomEvent<ConsentState>(CHANGE_EVENT, { detail: state }));
  return state;
}

export function openCookiePreferences(): void {
  window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));
}

export function onOpenCookiePreferences(handler: () => void): () => void {
  window.addEventListener(OPEN_PREFERENCES_EVENT, handler);
  return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, handler);
}

/**
 * The visitor's stored choice. `undefined` until read on the client (so server HTML never
 * contains tags), `null` when no choice has been made yet.
 */
export function useConsent(): ConsentState | null | undefined {
  const [state, setState] = useState<ConsentState | null | undefined>(undefined);

  useEffect(() => {
    setState(readConsent());

    const onChange = (event: Event) =>
      setState((event as CustomEvent<ConsentState>).detail ?? readConsent());
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setState(readConsent());
    };

    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return state;
}
