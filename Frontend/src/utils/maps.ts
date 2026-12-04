const GOOGLE_MAPS_HOSTS = new Set([
  'www.google.com',
  'google.com',
  'maps.google.com',
  'www.google.com.tr',
  'google.com.tr',
]);

/**
 * The CMS map URL becomes an iframe `src`; only Google Maps embed URLs are accepted
 * (same rule as the API's SiteSettingsRules.IsAllowedMapsEmbedUrl).
 */
export function isAllowedMapsEmbedUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' || !GOOGLE_MAPS_HOSTS.has(parsed.hostname)) {
      return false;
    }
    return (
      parsed.pathname.startsWith('/maps/embed') ||
      (parsed.pathname.startsWith('/maps') && parsed.searchParams.get('output') === 'embed')
    );
  } catch {
    return false;
  }
}

/** A plain Google Maps search link (opens in a new tab, no embed, no consent needed). */
export function googleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
