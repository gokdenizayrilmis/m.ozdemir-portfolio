import ImageLightboxModal from '@/components/public/ImageLightboxModal';
import { Award, ZoomIn } from 'lucide-react';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

interface DoctorAboutSectionProps {
  locale?: Locale;
}

export default function DoctorAboutSection({
  locale = DEFAULT_LOCALE,
}: DoctorAboutSectionProps) {
  const dict = getDictionary(locale);
  const portraitUrl = '/corporate/doctor-portrait.jpg';

  return (
    <section
      id="hakkimda"
      className="scroll-mt-24 bg-gradient-to-b from-white via-clinic-canvas to-peach-100/40 py-10 sm:py-14 border-y border-bronze-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Badge + Doctor Clinical Portrait */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
              <Award className="w-4 h-4 text-bronze-700 shrink-0" />
              <span>{dict.doctorAbout.badge}</span>
            </div>

            {portraitUrl && (
              <ImageLightboxModal
                title="Prof. Dr. Mustafa Özdemir"
                subtitle={dict.doctorAbout.portraitSubtitle}
                imageUrl={portraitUrl}
                triggerAriaLabel={dict.doctorAbout.zoomAria}
                closeAriaLabel={dict.buttons.closeModalAria}
                triggerClassName="group block w-full text-start relative rounded-3xl p-2 bg-gradient-to-br from-bronze-400/50 via-bronze-600/30 to-espresso-800/40 shadow-2xl shadow-espresso-900/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze-600 cursor-zoom-in"
                titleClassName="text-sm font-serif font-bold"
              >
                <div className="relative rounded-[22px] overflow-hidden bg-white border border-peach-200/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitUrl}
                    alt="Prof. Dr. Mustafa Özdemir"
                    width={600}
                    height={750}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block object-contain"
                  />
                  <div className="absolute top-3 end-3 px-2.5 py-1.5 rounded-xl bg-espresso-900/75 text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 backdrop-blur-sm">
                    <ZoomIn className="w-3.5 h-3.5 text-peach-200" />
                    <span>{dict.doctorAbout.zoomLabel}</span>
                  </div>
                </div>
              </ImageLightboxModal>
            )}
          </div>

          {/* RIGHT COLUMN: Academic Biography & Expertise */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-espresso-900 tracking-tight leading-[1.12]">
              Prof. Dr. Mustafa Özdemir
            </h2>

            <div className="space-y-3 text-sm sm:text-[15px] text-espresso-800/85 leading-relaxed">
              {dict.doctorAbout.bioParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Light Luxury Medical UI — 4-Card Trust & Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-bronze-200/70">
          {dict.doctorAbout.stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-white rounded-2xl border border-stone-100 p-8 sm:p-9 text-center flex flex-col items-center shadow-[0_10px_40px_-15px_rgba(0,0,0,0.08)] hover:shadow-[0_20px_50px_-12px_rgba(180,131,91,0.18)] hover:-translate-y-1 transition-all duration-300"
            >
              <span
                dir="ltr"
                className="text-4xl md:text-5xl font-bold text-[#B8860B] tracking-tight"
              >
                {stat.value}
              </span>
              <div className="w-8 h-0.5 bg-amber-600/60 my-4" />
              <h4 className="text-lg font-bold text-slate-900 mb-3">
                {stat.title}
              </h4>
              <p className="text-sm text-slate-500 leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
