import { FadeIn } from '@/components/public/MotionPrimitives';
import ImageLightboxModal from '@/components/public/ImageLightboxModal';
import { ExternalLink, ShieldCheck, ZoomIn } from 'lucide-react';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

const HEALTH_TURKIYE_URL =
  'https://www.healthturkiye.gov.tr/hospital/prof.-dr.-mustafa-ozdemir-muayenehanesi';

interface HealthTourismSectionProps {
  locale?: Locale;
}

export default function HealthTourismSection({
  locale = DEFAULT_LOCALE,
}: HealthTourismSectionProps) {
  const dict = getDictionary(locale);
  const ministryCertUrl = '/corporate/ministry-certificate.jpeg';
  const healthTurkiyeCertUrl = '/corporate/health-turkiye-certificate.jpeg';

  return (
    <section
      id="saglik-turizmi"
      className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 space-y-10"
    >
      {/* Centered Header */}
      <FadeIn className="text-center max-w-3xl mx-auto space-y-3.5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-bronze-700 shrink-0" />
          <span>{dict.healthTourism.badge}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
          {dict.healthTourism.title}
        </h2>
        <div className="w-14 h-1 bg-bronze-600 rounded-full mx-auto" />
        <p className="text-xs sm:text-sm text-espresso-800/75 leading-relaxed pt-1">
          {dict.healthTourism.subtitle}
        </p>
      </FadeIn>

      {/* Two Equal Large Cards Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
        {/* Left Card: Ministry Certificate (Zoomable) */}
        <div className="group bg-white rounded-3xl border border-bronze-200/80 shadow-sm hover:shadow-xl hover:shadow-bronze-900/10 hover:border-bronze-400/90 transition-all duration-300 overflow-hidden flex flex-col">
          <ImageLightboxModal
            title={dict.healthTourism.ministryCertTitle}
            subtitle={dict.healthTourism.ministryCertSubtitle}
            imageUrl={ministryCertUrl}
            triggerAriaLabel={dict.healthTourism.ministryCertTriggerAria}
            closeAriaLabel={dict.buttons.closeModalAria}
            triggerClassName="relative w-full h-64 sm:h-72 p-4 bg-white flex items-center justify-center cursor-zoom-in focus:outline-none"
            titleClassName="text-sm font-sans font-bold"
            footerLabel={dict.healthTourism.ministryCertTitle}
            footerActionLabel={dict.healthTourism.ministryCertFooterAction}
          >
            {ministryCertUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ministryCertUrl}
                alt={dict.healthTourism.ministryCertTitle}
                width={480}
                height={360}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain rounded-xl group-hover:scale-[1.02] transition-transform duration-300"
              />
            )}
            <span className="absolute top-3.5 end-3.5 px-2.5 py-1.5 rounded-xl bg-espresso-900/75 text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 backdrop-blur-sm">
              <ZoomIn className="w-3.5 h-3.5 text-peach-200" />
              <span>{dict.healthTourism.zoomLabel}</span>
            </span>
          </ImageLightboxModal>
        </div>

        {/* Right Card: Health Türkiye Official Portal */}
        <div className="group bg-white rounded-3xl border border-bronze-200/80 shadow-sm hover:shadow-xl hover:shadow-bronze-900/10 hover:border-bronze-400/90 transition-all duration-300 overflow-hidden flex flex-col">
          <a
            href={HEALTH_TURKIYE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={dict.healthTourism.healthTurkiyeAria}
            className="relative w-full h-64 sm:h-72 p-6 sm:p-8 bg-white flex items-center justify-center focus:outline-none"
          >
            {healthTurkiyeCertUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={healthTurkiyeCertUrl}
                alt={dict.healthTourism.healthTurkiyeLabel}
                width={480}
                height={360}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
              />
            )}
          </a>

          <div className="px-5 py-4 bg-clinic-canvas/60 border-t border-bronze-100 flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-bold text-espresso-900">
              {dict.healthTourism.healthTurkiyeLabel}
            </span>
            <a
              href={HEALTH_TURKIYE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-bronze-600 hover:bg-bronze-500 text-white text-xs font-semibold shadow-sm transition"
            >
              <span>{dict.healthTourism.viewProfile}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
