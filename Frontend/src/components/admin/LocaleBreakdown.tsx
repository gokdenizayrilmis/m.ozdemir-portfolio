'use client';

import { m } from 'motion/react';
import type { LocaleClickStat } from '@/types';

const LOCALE_META: Record<
  string,
  { code: string; label: string; bar: string; badge: string; text: string }
> = {
  tr: {
    code: 'TR',
    label: 'Türkçe',
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200/70',
    text: 'text-amber-700',
  },
  en: {
    code: 'EN',
    label: 'English',
    bar: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-700 ring-sky-200/70',
    text: 'text-sky-700',
  },
  ar: {
    code: 'AR',
    label: 'العربية',
    bar: 'bg-violet-500',
    badge: 'bg-violet-50 text-violet-700 ring-violet-200/70',
    text: 'text-violet-700',
  },
};

const ORDER = ['tr', 'en', 'ar'] as const;

interface LocaleBreakdownProps {
  stats?: LocaleClickStat[] | null;
}

/**
 * Conversions per site language. The language comes from the page the visitor
 * clicked on (/en/…, /ar/…, everything else Turkish).
 */
export default function LocaleBreakdown({ stats }: LocaleBreakdownProps) {
  const rows = ORDER.map((locale) => {
    const s = stats?.find((x) => x.locale === locale);
    return {
      locale,
      total: s?.total ?? 0,
      whatsApp: s?.whatsApp ?? 0,
      phone: s?.phone ?? 0,
    };
  });
  const total = rows.reduce((acc, r) => acc + r.total, 0);
  const percent = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <section
      aria-labelledby="locale-breakdown-title"
      className="space-y-3"
      data-testid="locale-breakdown"
    >
      <div className="flex items-center justify-between gap-2">
        <h4
          id="locale-breakdown-title"
          className="text-[11px] font-semibold uppercase tracking-wider text-slate-500"
        >
          Dile Göre Dağılım
        </h4>
        <span
          className="text-[10px] text-slate-400"
          title="Dil, tıklamanın yapıldığı sayfanın adresinden (/en, /ar) belirlenir."
        >
          Sayfa diline göre
        </span>
      </div>

      {/* Stacked share bar */}
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={rows
          .map((r) => `${LOCALE_META[r.locale].code} %${percent(r.total)}`)
          .join(', ')}
      >
        {rows.map((r) =>
          r.total > 0 ? (
            <m.div
              key={r.locale}
              initial={{ width: 0 }}
              animate={{ width: `${(r.total / total) * 100}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className={`${LOCALE_META[r.locale].bar} h-full first:rounded-l-full last:rounded-r-full`}
            />
          ) : null
        )}
      </div>

      <ul className="grid grid-cols-3 gap-2" aria-label="Dillere göre dönüşüm sayıları">
        {rows.map((r) => {
          const meta = LOCALE_META[r.locale];
          return (
            <li
              key={r.locale}
              data-locale={r.locale}
              className="rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2"
              title={`${meta.label}: ${r.whatsApp} WhatsApp, ${r.phone} telefon`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${meta.badge}`}
                >
                  {meta.code}
                </span>
                <span className={`text-[10px] font-semibold tabular-nums ${meta.text}`}>
                  %{percent(r.total)}
                </span>
              </div>
              <div className="mt-1.5 text-lg font-heading font-bold leading-none text-slate-900 tabular-nums">
                {r.total}
              </div>
              <div className="mt-1 text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
                <span className="text-emerald-600">{r.whatsApp} WA</span>
                <span className="mx-1 text-slate-300">·</span>
                <span className="text-indigo-600">{r.phone} Tel</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
