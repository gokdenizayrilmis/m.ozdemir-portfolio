'use client';

import { openCookiePreferences } from '@/utils/consent';

/** Footer link that reopens the cookie banner so consent can be changed or withdrawn. */
export default function CookiePreferencesButton({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <button type="button" onClick={openCookiePreferences} className={className}>
      {label}
    </button>
  );
}
