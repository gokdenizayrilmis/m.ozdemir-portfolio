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

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
      { protocol: 'https', hostname: '**.onrender.com', pathname: '/uploads/**' },
      { protocol: 'https', hostname: 'drmustafaozdemir.com', pathname: '/uploads/**' },
      { protocol: 'https', hostname: 'api.drmustafaozdemir.com', pathname: '/uploads/**' },
      { protocol: 'http', hostname: 'localhost', port: '5145', pathname: '/uploads/**' },
      { protocol: 'http', hostname: '127.0.0.1', port: '5145', pathname: '/uploads/**' },
      { protocol: 'http', hostname: 'localhost', port: '5000', pathname: '/uploads/**' },
      { protocol: 'http', hostname: '127.0.0.1', port: '5000', pathname: '/uploads/**' },
    ],
  },
};

export default nextConfig;
