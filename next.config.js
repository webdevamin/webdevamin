/** @type {import('next').NextConfig} */
const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin();

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  poweredByHeader: false,
  images: {
    // Ensure custom Cloudflare loader runs in both dev and prod
    unoptimized: false,
    loader: 'custom',
    loaderFile: './imageLoader.js',
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://eu.i.posthog.com/:path*",
      },
      {
        source: "/ingest/decide",
        destination: "https://eu.i.posthog.com/decide",
      },
    ];
  },
  async redirects() {
    return [
      // The Brugge page was merged into the Dutch homepage
      {
        source: '/nl/website-laten-maken-brugge',
        destination: '/nl',
        permanent: true,
      },
      {
        source: '/nl/website-laten-maken-brugge/',
        destination: '/nl',
        permanent: true,
      },
      // Short link to the quote page, for sharing. A ?pakket= value is passed on.
      {
        source: '/offerte',
        destination: '/nl/offerte',
        permanent: false,
      },
      // Old booking links, now to the contact page.
      {
        source: '/afspraak',
        destination: '/nl/contact',
        permanent: false,
      },
      {
        source: '/afspraak/',
        destination: '/nl/contact',
        permanent: false,
      },
      {
        source: '/meeting',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/nl/meeting',
        destination: '/nl/contact',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
};


module.exports = withNextIntl(nextConfig);
