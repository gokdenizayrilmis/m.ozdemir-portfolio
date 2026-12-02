'use client';

import { useEffect } from 'react';
import { FALLBACK_SETTINGS } from '@/services/settings.service';

// The API may be down when this renders, so contact details come from the
// bundled fallback settings: patients can always still reach the clinic.
const PHONE = FALLBACK_SETTINGS.phoneNumbers?.[0] ?? '';
const WHATSAPP = FALLBACK_SETTINGS.whatsAppNumber?.replace(/\D/g, '') ?? '';

/**
 * Last-resort boundary for errors thrown by a root layout (e.g. site settings
 * could not be loaded). It replaces the whole document, so it is kept
 * dependency-free and trilingual.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="tr">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#FAF8F5', color: '#2b1d14' }}>
        <main role="alert" style={{ maxWidth: 560, margin: '0 auto', padding: '15vh 24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: 24, marginBottom: 12 }}>Sayfa şu an yüklenemiyor</h1>
          <p lang="en" style={{ margin: '4px 0' }}>This page can’t be loaded right now.</p>
          <p lang="ar" dir="rtl" style={{ margin: '4px 0' }}>تعذّر تحميل الصفحة حاليًا.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, padding: '12px 24px', borderRadius: 999, border: 0, background: '#2b1d14', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
          >
            Tekrar dene · Try again · حاول مرة أخرى
          </button>
          <p style={{ marginTop: 28, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {WHATSAPP && (
              <a href={`https://wa.me/${WHATSAPP}`} style={{ color: '#047857', fontWeight: 600 }}>
                WhatsApp
              </a>
            )}
            {PHONE && (
              <a href={`tel:${PHONE.replace(/[^\d+]/g, '')}`} style={{ color: '#2b1d14', fontWeight: 600 }} dir="ltr">
                {PHONE}
              </a>
            )}
          </p>
        </main>
      </body>
    </html>
  );
}
