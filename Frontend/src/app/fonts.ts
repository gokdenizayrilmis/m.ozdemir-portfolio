import { IBM_Plex_Sans_Arabic, Inter, Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';

/**
 * Self-hosted fonts. next/font downloads the files at build time and serves them from
 * the site's own origin, so visitors' IP addresses are never sent to Google Fonts (KVKK).
 *
 * Each font only defines a CSS variable here; globals.css and the Tailwind config map the
 * variables onto the font stacks. Turkish needs the latin-ext subset (ğ, ş, ı, İ).
 */
export const interFont = Inter({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-inter-face',
});

export const playfairFont = Playfair_Display({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-playfair-face',
});

export const jakartaFont = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-jakarta-face',
});

// Only the Arabic locale renders with it, so it is not preloaded on every page.
export const plexArabicFont = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-arabic-face',
});
