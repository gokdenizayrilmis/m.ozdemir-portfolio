'use client';

import { useId, useMemo, useState } from 'react';
import { m } from 'motion/react';
import type { DailyTrendPoint } from '@/types';

const THEMES = {
  whatsApp: { stroke: '#10b981', dot: 'bg-emerald-500', text: 'text-emerald-700', name: 'WhatsApp' },
  phone: { stroke: '#6366f1', dot: 'bg-indigo-500', text: 'text-indigo-700', name: 'Telefon' },
} as const;

interface ChannelSparklineProps {
  data: DailyTrendPoint[];
  channel: keyof typeof THEMES;
  /** e.g. "Son 30 Gün"; hourly when the range is today. */
  rangeLabel: string;
  hourly?: boolean;
}

const W = 100;
const H = 40;
const PAD_Y = 3;

/**
 * Small trend line of one conversion channel over the selected range.
 * Plain SVG (no chart library) so the KPI cards stay light.
 */
export default function ChannelSparkline({ data, channel, rangeLabel, hourly = false }: ChannelSparklineProps) {
  const theme = THEMES[channel];
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);

  const { points, line, area, max, total } = useMemo(() => {
    const values = data.map((d) => d[channel] ?? 0);
    const maxValue = Math.max(0, ...values);
    const n = values.length;
    const pts = values.map((v, i) => ({
      x: n > 1 ? (i / (n - 1)) * W : W / 2,
      y: H - PAD_Y - (maxValue > 0 ? (v / maxValue) * (H - PAD_Y * 2) : 0),
      v,
    }));
    const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
    return {
      points: pts,
      line: path,
      area: pts.length ? `${path} L${W},${H} L0,${H} Z` : '',
      max: maxValue,
      total: values.reduce((a, b) => a + b, 0),
    };
  }, [data, channel]);

  if (points.length === 0) return null;

  const peakIndex = points.findIndex((p) => p.v === max);
  const shown = active ?? (max > 0 ? peakIndex : null);
  const shownPoint = shown !== null ? points[shown] : null;
  const unit = hourly ? 'saatlik' : 'günlük';

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setActive(Math.round(ratio * (points.length - 1)));
  };

  return (
    <section className="space-y-2" aria-label={`${theme.name} ${unit} trend`} data-testid={`sparkline-${channel}`}>
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {rangeLabel} · {unit}
        </h4>
        {shownPoint && (
          <span className="text-[10px] text-slate-500 tabular-nums" aria-live="polite">
            {active === null && 'Zirve: '}
            <span className={`font-semibold ${theme.text}`}>{shownPoint.v}</span> · {data[shown!].label}
          </span>
        )}
      </div>

      <div
        className="relative h-20 rounded-xl bg-slate-50/60 border border-slate-100 px-1 pt-1 touch-none"
        onPointerMove={onMove}
        onPointerLeave={() => setActive(null)}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label={`${rangeLabel}: toplam ${total}, en yüksek ${max}`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={theme.stroke} stopOpacity={0.22} />
              <stop offset="100%" stopColor={theme.stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <m.path
            d={area}
            fill={`url(#${gradientId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
          <m.path
            d={line}
            fill="none"
            stroke={theme.stroke}
            strokeWidth={1.75}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            // pathLength (dash-based) animation breaks with non-scaling-stroke
            // on a stretched viewBox, so the line fades in instead.
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          />
        </svg>

        {shownPoint && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${theme.dot}`}
            style={{
              left: `calc(0.25rem + (100% - 0.5rem) * ${shownPoint.x / W})`,
              top: `calc(0.25rem + (100% - 0.25rem) * ${shownPoint.y / H})`,
            }}
          />
        )}
      </div>

      <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
        <span>{data[0].label}</span>
        {total === 0 ? <span>Bu aralıkta tıklama yok</span> : null}
        <span>{data[data.length - 1].label}</span>
      </div>
    </section>
  );
}
