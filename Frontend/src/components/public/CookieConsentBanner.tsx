'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { m } from 'motion/react';
import { Cookie, X } from 'lucide-react';
import type { Dictionary } from '@/i18n';
import {
  onOpenCookiePreferences,
  readConsent,
  saveConsent,
  useConsent,
  type ConsentChoice,
} from '@/utils/consent';

interface CookieConsentBannerProps {
  labels: Dictionary['cookieConsent'];
  policyHref: string;
}

// Mobile sizes first, desktop (lg) sizes after: the card stays as small as possible on phones.
const buttonBase =
  'inline-flex h-7 items-center justify-center rounded-md px-2.5 text-[11px] font-semibold whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze-500 focus-visible:ring-offset-1 lg:h-8 lg:rounded-lg lg:px-3 lg:text-[12px]';
const outlineButton = `${buttonBase} border border-espresso-900/70 text-espresso-900 hover:bg-peach-50`;
const solidButton = `${buttonBase} border border-espresso-900 bg-espresso-900 text-white hover:bg-espresso-800`;
const textLink =
  'text-[11px] lg:text-[11.5px] font-semibold text-espresso-800/80 underline decoration-bronze-300 underline-offset-4 hover:text-espresso-900';

/**
 * First-visit cookie consent (KVKK). A compact card: one sentence, then Reject and Accept
 * side by side with the same size, so refusing is as easy as accepting. "Preferences"
 * expands the same card into per-category switches. The footer's "Cookie Preferences"
 * link reopens it, so consent can be withdrawn as easily as it was given.
 */
export default function CookieConsentBanner({ labels, policyHref }: CookieConsentBannerProps) {
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice>({ analytics: false, marketing: false });
  const descId = useId();
  const titleId = useId();

  // First visit: no stored choice yet.
  useEffect(() => {
    if (consent === null) setOpen(true);
  }, [consent]);

  // Footer "Cookie Preferences" link.
  useEffect(
    () =>
      onOpenCookiePreferences(() => {
        const stored = readConsent();
        setChoice({
          analytics: stored?.analytics ?? false,
          marketing: stored?.marketing ?? false,
        });
        setShowPreferences(true);
        setOpen(true);
      }),
    []
  );

  if (!open) return null;

  const decide = (next: ConsentChoice) => {
    saveConsent(next);
    setOpen(false);
    setShowPreferences(false);
  };

  const hasStoredChoice = consent !== null && consent !== undefined;

  // Without a stored choice the card cannot be dismissed, only taken back to the first layer.
  const closePreferences = () => {
    setShowPreferences(false);
    if (hasStoredChoice) setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={showPreferences ? undefined : labels.dialogLabel}
      aria-labelledby={showPreferences ? titleId : undefined}
      aria-describedby={showPreferences ? undefined : descId}
      className="fixed z-[60] inset-x-2.5 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:inset-x-auto lg:start-5 lg:bottom-5 lg:w-[23rem] print:hidden"
    >
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="rounded-xl border border-bronze-200/80 bg-white/95 p-2.5 shadow-lg shadow-espresso-950/10 backdrop-blur-md lg:rounded-2xl lg:p-3.5"
      >
        {showPreferences ? (
          <>
            <div className="mb-1 flex items-center justify-between gap-3">
              <h2 id={titleId} className="text-[13px] font-bold tracking-tight text-espresso-900">
                {labels.title}
              </h2>
              <button
                type="button"
                onClick={closePreferences}
                aria-label={labels.close}
                className="-me-1 rounded-md p-1 text-espresso-800/60 transition hover:bg-peach-50 hover:text-espresso-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="-mx-1 max-h-[45dvh] divide-y divide-bronze-100 overflow-y-auto overscroll-contain px-1">
              <PreferenceRow
                title={labels.necessaryTitle}
                description={labels.necessaryDesc}
                statusLabel={labels.alwaysOn}
              />
              <PreferenceRow
                title={labels.analyticsTitle}
                description={labels.analyticsDesc}
                checked={choice.analytics}
                onChange={(analytics) => setChoice((c) => ({ ...c, analytics }))}
              />
              <PreferenceRow
                title={labels.marketingTitle}
                description={labels.marketingDesc}
                checked={choice.marketing}
                onChange={(marketing) => setChoice((c) => ({ ...c, marketing }))}
              />
            </ul>

            <div className="mt-2 flex items-center gap-1.5 lg:mt-3 lg:gap-2">
              <Link href={policyHref} className={`me-auto ${textLink}`}>
                {labels.policyLink}
              </Link>
              <button type="button" onClick={() => decide(choice)} className={outlineButton}>
                {labels.save}
              </button>
              <button
                type="button"
                onClick={() => decide({ analytics: true, marketing: true })}
                className={solidButton}
              >
                {labels.accept}
              </button>
            </div>
          </>
        ) : (
          <>
            <p
              id={descId}
              className="flex gap-1.5 text-[11px] leading-[1.35] text-espresso-800/85 lg:gap-2 lg:text-[12px] lg:leading-snug"
            >
              <Cookie className="mt-px h-3.5 w-3.5 shrink-0 text-bronze-600 lg:h-4 lg:w-4" aria-hidden="true" />
              <span>
                {labels.description}{' '}
                <Link href={policyHref} className={textLink}>
                  {labels.policyLink}
                </Link>
              </span>
            </p>

            <div className="mt-2 flex items-center gap-1.5 lg:mt-3 lg:gap-2">
              <button
                type="button"
                onClick={() => setShowPreferences(true)}
                className={`me-auto ${textLink}`}
              >
                {labels.preferences}
              </button>
              <button
                type="button"
                onClick={() => decide({ analytics: false, marketing: false })}
                className={`${outlineButton} min-w-[4.25rem] lg:min-w-[5rem]`}
              >
                {labels.reject}
              </button>
              <button
                type="button"
                onClick={() => decide({ analytics: true, marketing: true })}
                className={`${solidButton} min-w-[4.25rem] lg:min-w-[5rem]`}
              >
                {labels.accept}
              </button>
            </div>
          </>
        )}
      </m.div>
    </div>
  );
}

interface PreferenceRowProps {
  title: string;
  description: string;
  checked?: boolean;
  /** Shown instead of a switch for the category that cannot be turned off. */
  statusLabel?: string;
  onChange?: (checked: boolean) => void;
}

function PreferenceRow({ title, description, checked = false, statusLabel, onChange }: PreferenceRowProps) {
  const labelId = useId();
  const descId = useId();
  return (
    <li className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p id={labelId} className="text-[12px] font-semibold text-espresso-900">
          {title}
        </p>
        <p id={descId} className="mt-0.5 text-[11px] leading-snug text-espresso-800/70">
          {description}
        </p>
      </div>
      {statusLabel ? (
        <span className="shrink-0 pt-0.5 text-[10.5px] font-semibold text-emerald-700">
          {statusLabel}
        </span>
      ) : (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={labelId}
          aria-describedby={descId}
          onClick={() => onChange?.(!checked)}
          className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze-500 focus-visible:ring-offset-2 ${
            checked ? 'bg-espresso-900' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
              checked ? 'translate-x-[18px] rtl:-translate-x-[18px]' : 'translate-x-0.5 rtl:-translate-x-0.5'
            }`}
          />
        </button>
      )}
    </li>
  );
}
