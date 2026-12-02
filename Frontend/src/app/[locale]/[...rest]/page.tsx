import { notFound } from 'next/navigation';

/**
 * Catches multi-segment unknown paths (e.g. /a/b/c) so they render the
 * localized [locale]/not-found.tsx inside the site layout instead of
 * Next.js' bare default 404.
 */
export default function UnknownPath() {
  notFound();
}
