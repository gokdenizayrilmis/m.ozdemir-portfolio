'use client';

import { trackConversionClick } from '@/hooks/use-utm-tracker';
import { formatPhoneNumber } from '@/utils/cn';

interface TrackedPhoneLinkProps {
  phone: string;
  sourcePageSlug?: string;
  ariaSuffix?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function TrackedPhoneLink({
  phone,
  sourcePageSlug,
  ariaSuffix = 'numarasını ara',
  className,
  children,
}: TrackedPhoneLinkProps) {
  return (
    <a
      href={`tel:${formatPhoneNumber(phone)}`}
      onClick={() => trackConversionClick('PhoneClick', sourcePageSlug)}
      aria-label={`${phone} ${ariaSuffix}`}
      dir="ltr"
      className={className}
    >
      {children ?? phone}
    </a>
  );
}
