'use client';

import { trackConversionClick } from '@/hooks/use-utm-tracker';
import { formatPhoneNumber } from '@/utils/cn';

interface TrackedPhoneLinkProps {
  phone: string;
  sourcePageSlug?: string;
  className?: string;
}

export default function TrackedPhoneLink({
  phone,
  sourcePageSlug,
  className,
}: TrackedPhoneLinkProps) {
  return (
    <a
      href={`tel:${formatPhoneNumber(phone)}`}
      onClick={() => trackConversionClick('PhoneClick', sourcePageSlug)}
      className={className}
    >
      {phone}
    </a>
  );
}
