import { legacyRedirects } from './legacy-redirects.mjs';

const isProduction = process.env.NODE_ENV === 'production';

/** The API origin from NEXT_PUBLIC_API_URL, so any deployment host is allowed for /uploads. */
function apiUploadsPattern() {
  const api = new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5145/api');
  return {
    protocol: api.protocol.replace(':', ''),
    hostname: api.hostname,
    port: api.port,
    pathname: '/uploads/**',
  };
}

const localUploadPatterns = [
  { protocol: 'http', hostname: 'localhost', port: '5145', pathname: '/uploads/**' },
  { protocol: 'http', hostname: '127.0.0.1', port: '5145', pathname: '/uploads/**' },
  { protocol: 'http', hostname: 'localhost', port: '5000', pathname: '/uploads/**' },
  { protocol: 'http', hostname: '127.0.0.1', port: '5000', pathname: '/uploads/**' },
];

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Browsers ignore HSTS on plain-http responses, so local development is unaffected.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  // Framing/plugin/base-tag lockdown only: a script-src policy would have to allow
  // GTM-injected tags and Next.js inline scripts, so it is left out deliberately.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // DOMPurify runs on jsdom during SSR; keep both as plain Node requires instead of bundling.
  serverExternalPackages: ['isomorphic-dompurify', 'jsdom'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
  images: {
    // Only our own upload hosts may go through /_next/image. A wildcard host
    // would turn the optimizer into a free public image proxy (and let it
    // fetch arbitrary localhost ports). Other URLs are rendered unoptimized
    // by components/public/MediaImage.tsx.
    remotePatterns: [
      apiUploadsPattern(),
      { protocol: 'https', hostname: 'drmustafaozdemir.com', pathname: '/uploads/**' },
      { protocol: 'https', hostname: 'api.drmustafaozdemir.com', pathname: '/uploads/**' },
      ...(isProduction ? [] : localUploadPatterns),
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async redirects() {
    return legacyRedirects();
  },
};

export default nextConfig;
