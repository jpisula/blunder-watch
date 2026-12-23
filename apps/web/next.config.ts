import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep the checked-in agent instructions stable across local starts.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  rewrites() {
    // Serve the localized error boundary before Next's built-in /404 route.
    return Promise.resolve({
      beforeFiles: [{ source: '/404', destination: '/pl/404' }],
      afterFiles: [],
      fallback: [],
    });
  },
  redirects() {
    return Promise.resolve([{ source: '/', destination: '/pl', permanent: false }]);
  },
  headers() {
    return Promise.resolve([
      {
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]);
  },
};
export default nextConfig;
