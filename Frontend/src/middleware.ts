import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_LOCALE, LOCALES } from '@/i18n/config';

const IGNORED_PREFIXES = ['/api', '/admin', '/_next', '/clinic', '/corporate'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    IGNORED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    ) ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Slugs are lowercase: /kategori/DERMATOLOJI → /kategori/dermatoloji (one
  // canonical URL per page). Percent-escapes (%C3%87…) are left untouched.
  const lowercased = pathname.replace(/%[0-9A-Fa-f]{2}|[A-Z]/g, (m) =>
    m.length === 1 ? m.toLowerCase() : m
  );
  if (lowercased !== pathname) {
    const url = request.nextUrl.clone();
    url.pathname = lowercased;
    return NextResponse.redirect(url, 308);
  }

  // Redirect explicit /tr or /tr/* to clean root URLs
  if (pathname === `/${DEFAULT_LOCALE}`) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url, 308);
  }
  if (pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || '/';
    return NextResponse.redirect(url, 308);
  }

  // Already has a non-default locale prefix (/en or /ar)
  const hasExplicitLocale = LOCALES.some(
    (loc) =>
      loc !== DEFAULT_LOCALE &&
      (pathname === `/${loc}` || pathname.startsWith(`/${loc}/`))
  );
  if (hasExplicitLocale) {
    return NextResponse.next();
  }

  // Rewrite default locale paths internally to /tr/*
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname =
    pathname === '/' ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: ['/((?!api|admin|_next/static|_next/image|clinic|corporate|.*\\..*).*)'],
};
