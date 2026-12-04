/**
 * Permanent redirects from the old WordPress site (wp-sitemap.xml) to the new URL structure.
 *
 * Only URLs whose path changed or was removed are listed. Identical ones (/, /kvkk/) are
 * left out: Next.js only strips their trailing slash. URLs with no counterpart go to the
 * closest category page, a home page section, or /blog.
 *
 * Destinations use the treatment/blog slugs of the new CMS. Changing one of those slugs
 * in the admin panel means updating it here too, and none of the old paths below may be
 * reused as a new slug (the redirect would shadow the page).
 *
 * `from` may end in a slash (WordPress style): Next.js removes it with its own 308
 * before these rules run. Query strings are carried over to the destination.
 */
export const LEGACY_URL_MAP = [
  // Blog posts and corporate pages
  { from: '/saclarini-sik-yikayanlar-dikkat/', to: '/kategori/sac-hastaliklari' },
  { from: '/kontrollu-guneslenme-sedef-hastaligini-tedavi-ediyor/', to: '/sedef-hastaligi-psoriasis' },
  { from: '/bahar-cilt-bakimi/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/yetki-belgemiz/', to: '/#saglik-turizmi' },
  { from: '/health-turkiye-profilimiz/', to: '/#saglik-turizmi' },
  { from: '/ornek-sayfa/', to: '/' },
  { from: '/hakkimzida/', to: '/#hakkimda' },
  { from: '/hakkimzida/team/', to: '/#hakkimda' },
  { from: '/hakkimzida/testimonials/', to: '/#hakkimda' },
  { from: '/hakkimzida/partners/', to: '/#hakkimda' },
  { from: '/iletisim/', to: '/#iletisim' },
  { from: '/randevu/', to: '/#iletisim' },
  { from: '/showcase/', to: '/#klinik-galeri' },
  { from: '/dergi/', to: '/blog' },
  { from: '/gazete/', to: '/blog' },
  { from: '/videolar/', to: '/blog' },
  { from: '/cerez-politikasi-aydinlatma-metni/', to: '/cerez-politikasi' },
  { from: '/basvuru-formu-bilgilendirme-metni/', to: '/kvkk' },
  { from: '/basvuru-formu-bilgilendirme-metni-2/', to: '/kvkk' },

  // Top-level service pages
  { from: '/dolgu/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/sac-dokulme-tedavisi/', to: '/sac-mezoterapisi-ve-sac-dokulmesi' },
  { from: '/fraksiyonel-lazer/', to: '/kilcal-damar-ve-varis-lazer-tedavisi' },
  { from: '/karbon-peeling/', to: '/kimyasal-peeling' },
  { from: '/mezoterapi/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/lumecca-leke-tedavisi/', to: '/lazerle-leke-tedavisi' },

  // Dermatolojik hastalıklar
  { from: '/dermatolojik-hastaliklar/', to: '/kategori/dermatoloji' },
  { from: '/dermatolojik-hastaliklar/lazerle-leke-tedavisi/', to: '/lazerle-leke-tedavisi' },
  { from: '/dermatolojik-hastaliklar/dovme-silme/', to: '/dovme-silme' },
  { from: '/dermatolojik-hastaliklar/ben-taramasi/', to: '/ben-taramasi-dermatoskopi' },
  { from: '/dermatolojik-hastaliklar/melanositik-nevuslar-benler/', to: '/ben-taramasi-dermatoskopi' },
  { from: '/dermatolojik-hastaliklar/deri-kanserleri/', to: '/ben-taramasi-dermatoskopi' },
  { from: '/dermatolojik-hastaliklar/hpv-genital-sigil-tedavisi/', to: '/hpv-genital-sigil-tedavisi' },
  { from: '/dermatolojik-hastaliklar/sigil/', to: '/hpv-genital-sigil-tedavisi' },
  { from: '/dermatolojik-hastaliklar/ekzema/', to: '/egzama-tedavisi' },
  { from: '/dermatolojik-hastaliklar/mantar-hastaliklari/', to: '/mantar-hastaliklari-tedavisi' },
  { from: '/dermatolojik-hastaliklar/gece-yanigi/', to: '/zona-gece-yanigi-tedavisi' },
  { from: '/dermatolojik-hastaliklar/ucuk/', to: '/ucuk-herpes-tedavisi' },
  { from: '/dermatolojik-hastaliklar/cocukta-deri-hastaliklari/', to: '/cocuk-deri-hastaliklari' },
  { from: '/dermatolojik-hastaliklar/tirnak-hastaliklari/', to: '/tirnak-hastaliklari-tedavisi' },
  { from: '/dermatolojik-hastaliklar/sedef-hsataliklari/', to: '/sedef-hastaligi-psoriasis' },
  { from: '/dermatolojik-hastaliklar/seboreik-dermatit/', to: '/seboreik-dermatit-tedavisi' },
  { from: '/dermatolojik-hastaliklar/liken-planus/', to: '/liken-planus-tedavisi' },
  { from: '/dermatolojik-hastaliklar/vitiligo/', to: '/kategori/dermatoloji' },
  { from: '/dermatolojik-hastaliklar/akne-sivilce/', to: '/akne-sivilce-tedavisi' },
  { from: '/dermatolojik-hastaliklar/gul-hastaligi/', to: '/gul-hastaligi-rozasea' },

  // Estetik uygulamalar
  { from: '/estetik-uygulamalar/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/estetik-uygulamalar/cilt-bakimi/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/estetik-uygulamalar/skleroterapi/', to: '/kilcal-damar-ve-varis-lazer-tedavisi' },
  { from: '/estetik-uygulamalar/kimyasal-peelingler/', to: '/kimyasal-peeling' },
  { from: '/estetik-uygulamalar/karbon-peeling/', to: '/kimyasal-peeling' },
  { from: '/estetik-uygulamalar/ameliyatsiz-ip-askisi/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/estetik-uygulamalar/leke-tedavileri/', to: '/lazerle-leke-tedavisi' },
  { from: '/estetik-uygulamalar/roller/', to: '/kategori/kozmetik-dermatoloji' },
  { from: '/estetik-uygulamalar/hiperhidroz/', to: '/hiperhidroz-asiri-terleme-tedavisi' },
  { from: '/estetik-uygulamalar/lipoliz-ve-sellulit-mezoterapisi/', to: '/kategori/kozmetik-dermatoloji' },

  // Saç hastalıkları
  { from: '/sac-hastaliklari/', to: '/kategori/sac-hastaliklari' },
  { from: '/sac-hastaliklari/sac-dokulmesi/', to: '/sac-mezoterapisi-ve-sac-dokulmesi' },
  { from: '/sac-hastaliklari/sac-mezoterapisi/', to: '/sac-mezoterapisi-ve-sac-dokulmesi' },
  { from: '/sac-hastaliklari/sac-kiran/', to: '/kategori/sac-hastaliklari' },
  { from: '/sac-hastaliklari/sac-ekimi/', to: '/kategori/sac-hastaliklari' },

  // Lazer
  { from: '/lazer/', to: '/kategori/lazer' },
  { from: '/lazer/leke-tedavileri/', to: '/lazerle-leke-tedavisi' },
  { from: '/lazer/sivilce-izleri-ve-catlaklar/', to: '/kilcal-damar-ve-varis-lazer-tedavisi' },
  { from: '/lazer/cilt-yenileme/', to: '/kategori/lazer' },
  { from: '/lazer/dovme-silme/', to: '/dovme-silme' },
  { from: '/lazer/tirnak-mantarlari/', to: '/tirnak-hastaliklari-tedavisi' },
  { from: '/lazer/kilcal-damar-ve-varisler/', to: '/kilcal-damar-ve-varis-lazer-tedavisi' },
  { from: '/lazer/sigil-nasir-et-benleri/', to: '/kategori/lazer' },
  { from: '/lazer/epilasyon/', to: '/kategori/lazer' },
];

/**
 * Old section prefixes. Any other page below them (attachment pages, deleted subpages)
 * goes to the matching new section. They run after LEGACY_URL_MAP, so the explicit
 * mappings above win.
 */
const LEGACY_SECTION_FALLBACKS = [
  { source: '/dermatolojik-hastaliklar/:path+', destination: '/kategori/dermatoloji' },
  { source: '/estetik-uygulamalar/:path+', destination: '/kategori/kozmetik-dermatoloji' },
  { source: '/sac-hastaliklari/:path+', destination: '/kategori/sac-hastaliklari' },
  { source: '/lazer/:path+', destination: '/kategori/lazer' },
  { source: '/hakkimzida/:path+', destination: '/#hakkimda' },
];

/** Category slugs of the new site (the categories seeded on first setup). */
const CATEGORY_SLUGS = ['dermatoloji', 'kozmetik-dermatoloji', 'sac-hastaliklari', 'lazer'];

/** Next.js treats ( ) { } : * + ? as path-to-regexp syntax; old WordPress URLs are literal. */
function escapeSource(path) {
  return path.replace(/[(){}:*+?]/g, (ch) => '\\' + ch);
}

/** Old paths in both spellings (decoded and percent-encoded), without the trailing slash. */
function sourceVariants(from) {
  let decoded = from.trim();
  // Full sitemap URLs are accepted too: only their path is matched.
  if (/^https?:\/\//i.test(decoded)) decoded = new URL(decoded).pathname;
  try {
    decoded = decodeURI(decoded);
  } catch {
    // Keep a malformed escape sequence as written.
  }
  if (!decoded.startsWith('/')) decoded = `/${decoded}`;
  if (decoded.length > 1) decoded = decoded.replace(/\/+$/, '');
  return [...new Set([decoded, encodeURI(decoded)])];
}

/** @returns {import('next/dist/lib/load-custom-routes').Redirect[]} */
export function legacyRedirects() {
  // Next.js strips the trailing slash first (308), so only the slash-less path needs a rule.
  const explicit = LEGACY_URL_MAP.flatMap(({ from, to }) =>
    sourceVariants(from)
      .filter((path) => path !== '/' && path !== to)
      .map((path) => ({ source: escapeSource(path), destination: to, permanent: true }))
  );

  // Generic WordPress archive URLs. None of them exist on the new site, so without these
  // they would all end in a 404 and lose their link equity.
  const categoryPattern = CATEGORY_SLUGS.join('|');
  const generic = [
    { source: `/category/:slug(${categoryPattern})/:rest*`, destination: '/kategori/:slug', permanent: true },
    { source: '/category/:path*', destination: '/blog', permanent: true },
    { source: '/tag/:path*', destination: '/blog', permanent: true },
    { source: '/etiket/:path*', destination: '/blog', permanent: true },
    { source: '/author/:path*', destination: '/', permanent: true },
    { source: '/feed/:path*', destination: '/blog', permanent: true },
    { source: '/page/:n([0-9]+)/:rest*', destination: '/blog', permanent: true },
    { source: '/blog/page/:n([0-9]+)/:rest*', destination: '/blog', permanent: true },
    // Plain WordPress post permalinks (/?p=123) have no slug to map from.
    { source: '/', has: [{ type: 'query', key: 'p' }], destination: '/blog', permanent: true },
  ];

  const sections = LEGACY_SECTION_FALLBACKS.map((rule) => ({ ...rule, permanent: true }));

  return [...explicit, ...sections, ...generic];
}
