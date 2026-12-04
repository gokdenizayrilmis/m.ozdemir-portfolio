import { SiteSettings } from '@/types';
import ContactActionButtons from '@/components/public/ContactActionButtons';
import TrackedPhoneLink from '@/components/public/TrackedPhoneLink';
import { FadeIn } from '@/components/public/MotionPrimitives';
import MapEmbed from '@/components/public/MapEmbed';
import { googleMapsSearchUrl, isAllowedMapsEmbedUrl } from '@/utils/maps';
import { Phone, PhoneCall, Mail, MapPin, Clock, Info } from 'lucide-react';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

interface ContactSectionProps {
  settings: SiteSettings | null;
  locale?: Locale;
}

export default function ContactSection({
  settings,
  locale = DEFAULT_LOCALE,
}: ContactSectionProps) {
  const dict = getDictionary(locale);
  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const secondPhone = settings?.phoneNumbers?.[1] ?? '';
  const workingHours =
    settings?.workingHours || dict.footer.defaultWorkingHours;
  const email = settings?.email || 'mustafaozdemir@yahoo.com';
  const address =
    settings?.address ||
    'Ataköy 7-8-9-10. Kısım Mah. Çobançeşme E-5 Yanyol Cad. Ataköy Towers B-Blok No:146, 34158 Bakırköy/İstanbul';
  const whatsappNumber = settings?.whatsAppNumber || '905522656436';
  const defaultMapEmbedUrl =
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.660602418987!2d28.8315!3d40.9895!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDU5JzIyLjIiTiAyOMKwNDknNTMuNCJF!5e0!3m2!1str!2str!4v1700000000000!5m2!1str!2str';
  // Only Google Maps embed URLs may become an iframe src (the API validates this too).
  const mapEmbedUrl = isAllowedMapsEmbedUrl(settings?.googleMapsEmbedUrl)
    ? settings!.googleMapsEmbedUrl.trim()
    : defaultMapEmbedUrl;

  return (
    <section
      id="iletisim"
      className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 space-y-10"
    >
      <FadeIn className="max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
          <MapPin className="w-3.5 h-3.5 text-bronze-700 shrink-0" />
          <span>{dict.contact.badge}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900">
          {dict.contact.title}
        </h2>
        <p className="text-sm text-espresso-800/75 leading-relaxed">
          {dict.contact.subtitle}
        </p>
      </FadeIn>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Contact Details Card */}
        <div className="lg:col-span-5">
          <div className="h-full bg-white rounded-3xl p-6 sm:p-8 border border-bronze-200/80 shadow-sm flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-peach-50 rounded-xl text-bronze-700 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-espresso-900 text-sm">
                    {dict.contact.addressTitle}
                  </h3>
                  <p className="text-xs text-espresso-800/75 mt-1 leading-relaxed">
                    {address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-peach-50 rounded-xl text-bronze-700 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <h3 className="font-semibold text-espresso-900 text-sm">
                    {dict.contact.phonesTitle}
                  </h3>
                  <div className="flex flex-col gap-2">
                    <TrackedPhoneLink
                      phone={phone}
                      ariaSuffix={dict.buttons.phoneAriaSuffix}
                      className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-peach-50/50 hover:bg-peach-50 border border-bronze-200/80 hover:border-bronze-400 transition-all"
                    >
                      <span
                        dir="ltr"
                        className="text-xs sm:text-sm font-semibold text-espresso-900 group-hover:text-bronze-700 transition-colors tabular-nums"
                      >
                        {phone}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-bronze-200/80 text-[11px] font-semibold text-bronze-700 group-hover:bg-[#B8864B] group-hover:text-white group-hover:border-[#B8864B] transition-colors shrink-0">
                        <PhoneCall className="w-3 h-3" />
                        <span>{dict.contact.callChip}</span>
                      </span>
                    </TrackedPhoneLink>
                    {secondPhone.trim() && (
                      <TrackedPhoneLink
                        phone={secondPhone}
                        ariaSuffix={dict.buttons.phoneAriaSuffix}
                        className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-peach-50/50 hover:bg-peach-50 border border-bronze-200/80 hover:border-bronze-400 transition-all"
                      >
                        <span
                          dir="ltr"
                          className="text-xs sm:text-sm font-semibold text-espresso-900 group-hover:text-bronze-700 transition-colors tabular-nums"
                        >
                          {secondPhone}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-bronze-200/80 text-[11px] font-semibold text-bronze-700 group-hover:bg-[#B8864B] group-hover:text-white group-hover:border-[#B8864B] transition-colors shrink-0">
                          <PhoneCall className="w-3 h-3" />
                          <span>{dict.contact.callChip}</span>
                        </span>
                      </TrackedPhoneLink>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-peach-50 rounded-xl text-bronze-700 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-espresso-900 text-sm">
                    {dict.contact.emailTitle}
                  </h3>
                  <p className="text-xs text-espresso-800/75 mt-1">
                    <a
                      href={`mailto:${email}`}
                      dir="ltr"
                      className="font-medium text-espresso-900 hover:text-bronze-700 underline decoration-bronze-300/80 underline-offset-4 transition"
                    >
                      {email}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-peach-50 rounded-xl text-bronze-700 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-espresso-900 text-sm">
                    {dict.contact.hoursTitle}
                  </h3>
                  <p className="text-xs text-espresso-800/75 mt-1 leading-relaxed">
                    {workingHours}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-peach-50/70 border border-peach-200/70 rounded-2xl p-3.5">
                <Info className="w-4 h-4 text-bronze-700 shrink-0 mt-0.5" />
                <p className="text-xs text-espresso-800/80 leading-relaxed">
                  {dict.contact.infoNote}
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="pt-4 border-t border-bronze-100">
              <ContactActionButtons
                phone={phone}
                whatsappNumber={whatsappNumber}
                whatsappMessage={dict.buttons.whatsappDefaultMsg}
                callLabel={dict.buttons.callUs}
                whatsappLabel={dict.buttons.whatsappReach}
                layout="grid"
              />
            </div>
          </div>
        </div>

        {/* Right: Map Embed */}
        <div className="lg:col-span-7">
          <div className="h-full bg-white rounded-3xl p-4 sm:p-6 border border-bronze-200/80 shadow-sm flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-4 px-1">
              <h3 className="font-sans font-bold text-espresso-900 text-lg tracking-tight">
                {dict.contact.mapTitle}
              </h3>
              <span className="text-xs font-semibold text-bronze-700 bg-peach-50 border border-peach-200/70 px-3 py-1 rounded-full">
                {dict.contact.mapBadge}
              </span>
            </div>
            <div className="w-full flex-1 min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-bronze-100">
              <MapEmbed
                src={mapEmbedUrl}
                title={dict.contact.mapIframeTitle}
                placeLabel="Prof. Dr. Mustafa Özdemir"
                consentText={dict.contact.mapConsentText}
                loadLabel={dict.contact.mapLoadButton}
                openLabel={dict.contact.mapOpenInGoogle}
                externalUrl={googleMapsSearchUrl(address)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
