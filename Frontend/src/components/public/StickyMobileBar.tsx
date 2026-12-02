'use client';

import { trackConversionClick } from '@/hooks/use-utm-tracker';
import ContactActionButtons from '@/components/public/ContactActionButtons';
import WhatsAppIcon from '@/components/public/WhatsAppIcon';
import { createWhatsAppUrl } from '@/utils/cn';

import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';

interface StickyMobileBarProps {
  phone: string;
  whatsappNumber: string;
  locale?: Locale;
}

export default function StickyMobileBar({
  phone,
  whatsappNumber,
  locale = DEFAULT_LOCALE,
}: StickyMobileBarProps) {
  const dict = getDictionary(locale);
  const waUrl = createWhatsAppUrl(
    whatsappNumber,
    dict.buttons.whatsappDefaultMsg
  );

  const handleWhatsAppClick = () => {
    trackConversionClick('WhatsAppClick');
  };

  return (
    <>
      {/* Desktop Floating Pulsing WhatsApp Button (inside a landmark for screen readers) */}
      <aside
        aria-label={dict.buttons.floatingWhatsappAria}
        className="hidden lg:block fixed bottom-7 end-7 z-50"
      >
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleWhatsAppClick}
        aria-label={dict.buttons.floatingWhatsappAria}
        title={dict.buttons.floatingWhatsappTitle}
        className="relative flex items-center justify-center w-16 h-16 rounded-full group focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/60"
      >
        {/* Outer Soft Green Halo */}
        <span className="absolute inset-0 rounded-full bg-[#25D366]/25 scale-125 group-hover:scale-135 transition-transform duration-300" />
        {/* Pulsing Ping Ring */}
        <span className="absolute inset-0 rounded-full bg-[#25D366]/55 animate-ping motion-reduce:animate-none [animation-duration:2.2s]" />
        {/* Main Green Circle with Official WhatsApp Icon */}
        <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe57] text-white shadow-xl shadow-[#25D366]/40 transition-transform duration-200 group-hover:scale-105">
          <WhatsAppIcon className="w-7 h-7" />
        </span>
      </a>
      </aside>

      {/* Mobile Sticky Bottom Action Bar */}
      <aside
        aria-label={dict.buttons.stickyBarAria}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-bronze-200 px-3 py-2.5 shadow-2xl pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <ContactActionButtons
          phone={phone}
          whatsappNumber={whatsappNumber}
          whatsappMessage={dict.buttons.whatsappDefaultMsg}
          callLabel={dict.buttons.callUs}
          whatsappLabel={dict.buttons.whatsappReach}
          layout="sticky-bar"
        />
      </aside>
    </>
  );
}
