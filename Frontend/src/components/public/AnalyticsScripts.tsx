'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Script from 'next/script';
import { toGoogleConsent, useConsent } from '@/utils/consent';
import { resolveTrackingIds, setAnalyticsChannel } from '@/utils/analytics';

interface AnalyticsScriptsProps {
  gtmId?: string | null;
  ga4Id?: string | null;
}

/**
 * Google tags, loaded only after cookie consent (Consent Mode v2, basic implementation).
 * Before a choice, or after "Reject", no request is made to Google at all.
 */
export default function AnalyticsScripts({ gtmId, ga4Id }: AnalyticsScriptsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const consent = useConsent();

  const ids = resolveTrackingIds(gtmId, ga4Id);
  const cleanGtmId = ids.gtmId;
  const cleanGa4Id = ids.ga4Id;
  const hasConsent = Boolean(consent && (consent.analytics || consent.marketing));
  const tagsEnabled = hasConsent && Boolean(cleanGtmId || cleanGa4Id);

  // Conversion events use one channel: GTM when configured (it owns GA4/Ads), otherwise gtag.
  useEffect(() => {
    if (!tagsEnabled) {
      setAnalyticsChannel(null);
      return;
    }
    setAnalyticsChannel(cleanGtmId ? 'gtm' : 'gtag', cleanGa4Id ?? null);
  }, [tagsEnabled, cleanGtmId, cleanGa4Id]);

  // Track SPA route changes (App Router navigations) as page views: each configured tag gets
  // its own page view (GA4 config uses send_page_view: false, GTM listens for virtual_page_view).
  useEffect(() => {
    if (!tagsEnabled || !pathname) return;

    // Wait one tick so Next.js updates document.title for the new route
    const timer = setTimeout(() => {
      const query = searchParams?.toString();
      const pagePath = query ? `${pathname}?${query}` : pathname;
      const win = window as unknown as {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
      };

      if (cleanGa4Id && typeof win.gtag === 'function') {
        win.gtag('event', 'page_view', {
          page_title: document.title,
          page_location: window.location.href,
          page_path: pagePath,
          send_to: cleanGa4Id,
        });
      }

      if (cleanGtmId) {
        win.dataLayer = win.dataLayer || [];
        win.dataLayer.push({
          event: 'virtual_page_view',
          page_title: document.title,
          page_path: pagePath,
        });
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [pathname, searchParams, tagsEnabled, cleanGtmId, cleanGa4Id]);

  if (!tagsEnabled || !consent) {
    return null;
  }

  // Consent defaults must be queued before any tag reads the dataLayer, so they live in the
  // same inline script that bootstraps GTM / gtag. JSON.stringify keeps the values inert.
  const consentUpdate = JSON.stringify(toGoogleConsent(consent));
  const bootstrap = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted',
      wait_for_update: 500
    });
    gtag('consent', 'update', ${consentUpdate});
    gtag('set', 'ads_data_redaction', ${consent.marketing ? 'false' : 'true'});
    ${
      cleanGtmId
        ? `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${cleanGtmId}');`
        : ''
    }
    ${
      cleanGa4Id
        ? `gtag('js', new Date());
    gtag('config', '${cleanGa4Id}', { send_page_view: false });`
        : ''
    }
  `;

  return (
    <>
      <Script
        id="google-consent-bootstrap"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: bootstrap }}
      />
      {cleanGa4Id && (
        <Script
          id="ga4-src"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${cleanGa4Id}`}
        />
      )}
    </>
  );
}
