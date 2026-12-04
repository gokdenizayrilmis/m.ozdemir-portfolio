'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useConsent } from '@/utils/consent';

interface MapEmbedProps {
  src: string;
  title: string;
  /** Name shown on the pin of the map preview. */
  placeLabel: string;
  consentText: string;
  loadLabel: string;
  openLabel: string;
  externalUrl: string;
}

/**
 * Google Map that loads directly once the visitor accepted cookies (Marketing), and
 * otherwise shows a self-drawn map preview: nothing is requested from Google until the
 * visitor clicks it, so no IP address is sent abroad without consent (KVKK).
 */
export default function MapEmbed({
  src,
  title,
  placeLabel,
  consentText,
  loadLabel,
  openLabel,
  externalUrl,
}: MapEmbedProps) {
  const consent = useConsent();
  const [clicked, setClicked] = useState(false);

  if (clicked || consent?.marketing) {
    return (
      <iframe
        src={src}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen={false}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        title={title}
        className="bg-[#f1ece4]"
      />
    );
  }

  // Until the stored choice is read (first client render) only the drawing is shown,
  // so a visitor who already accepted does not see the button flash.
  const choiceKnown = consent !== undefined;

  return (
    <div className="group relative h-full w-full overflow-hidden bg-[#f1ece4]">
      <button
        type="button"
        onClick={() => setClicked(true)}
        disabled={!choiceKnown}
        aria-label={`${loadLabel}: ${title}`}
        className="absolute inset-0 h-full w-full cursor-pointer text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bronze-500 disabled:cursor-default"
      >
        <MapDrawing />

        <span className="absolute left-1/2 top-[44%] flex -translate-x-1/2 -translate-y-full flex-col items-center">
          <span className="mb-1 max-w-[14rem] truncate rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-espresso-900 shadow-md">
            {placeLabel}
          </span>
          <svg viewBox="0 0 24 24" className="h-9 w-9 drop-shadow-md" aria-hidden="true">
            <path
              d="M12 1.8c-4.2 0-7.4 3.2-7.4 7.3 0 5.4 6.4 12.4 6.7 12.7a1 1 0 0 0 1.4 0c.3-.3 6.7-7.3 6.7-12.7 0-4.1-3.2-7.3-7.4-7.3z"
              fill="#ea4335"
              stroke="#b3261e"
              strokeWidth="0.8"
            />
            <circle cx="12" cy="9.2" r="2.7" fill="#7a1a14" />
          </svg>
        </span>

        {choiceKnown && (
          <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-xl bg-white/95 px-3 py-2.5 shadow-lg shadow-espresso-950/10 backdrop-blur-sm">
            <span className="text-[11px] leading-snug text-espresso-800/75">{consentText}</span>
            <span className="inline-flex h-8 shrink-0 items-center rounded-lg bg-espresso-900 px-3.5 text-xs font-semibold text-white transition group-hover:bg-espresso-800">
              {loadLabel}
            </span>
          </span>
        )}
      </button>

      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-espresso-900 shadow-md transition hover:bg-white"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        {openLabel}
      </a>
    </div>
  );
}

/** A generic street-map drawing (no real map data, nothing loaded from outside). */
function MapDrawing() {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
      aria-hidden="true"
    >
      <rect width="400" height="300" fill="#f1ece4" />
      <g fill="#e6ddd0">
        <rect x="8" y="8" width="44" height="28" rx="3" />
        <rect x="108" y="4" width="70" height="24" rx="3" />
        <rect x="226" y="2" width="58" height="20" rx="3" />
        <rect x="14" y="62" width="40" height="40" rx="3" />
        <rect x="104" y="48" width="78" height="44" rx="3" />
        <rect x="232" y="40" width="62" height="42" rx="3" />
        <rect x="346" y="30" width="48" height="50" rx="3" />
        <rect x="16" y="138" width="56" height="40" rx="3" />
        <rect x="112" y="134" width="40" height="36" rx="3" />
        <rect x="226" y="126" width="72" height="40" rx="3" />
        <rect x="346" y="120" width="50" height="46" rx="3" />
        <rect x="24" y="200" width="50" height="30" rx="3" />
        <rect x="236" y="190" width="66" height="36" rx="3" />
        <rect x="350" y="186" width="44" height="40" rx="3" />
      </g>
      <g fill="#d5e5c6">
        <rect x="300" y="40" width="40" height="44" rx="8" />
        <path d="M120 186 q22 -12 44 0 l6 38 q-28 12 -56 0 z" />
      </g>
      <path d="M0 246 C 80 232 160 258 240 244 S 360 232 400 240 V300 H0 Z" fill="#c9deec" />
      <g fill="none" stroke="#ffffff" strokeLinecap="round">
        <path d="M-10 44 L410 26" strokeWidth="5" />
        <path d="M-10 190 L410 174" strokeWidth="6" />
        <path d="M70 -10 L98 250" strokeWidth="7" />
        <path d="M196 -10 L216 246" strokeWidth="7" />
        <path d="M318 -10 L340 240" strokeWidth="6" />
        <path d="M120 112 L168 246" strokeWidth="3.5" />
        <path d="M-10 236 Q200 226 410 228" strokeWidth="4" />
        <path d="M-10 118 L410 100" strokeWidth="13" />
      </g>
      <path d="M-10 118 L410 100" stroke="#f4d28c" strokeWidth="8" strokeLinecap="round" fill="none" />
    </svg>
  );
}
