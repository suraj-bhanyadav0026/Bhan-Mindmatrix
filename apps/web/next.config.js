/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

function resolveApiOrigin(rawUrl) {
  if (!rawUrl) return 'http://localhost:5001';
  try {
    return new URL(rawUrl).origin;
  } catch {
    return null;
  }
}

const apiOrigin = resolveApiOrigin(process.env.NEXT_PUBLIC_API_URL);
const isLocalApi = !apiOrigin || apiOrigin.startsWith('http://localhost') || apiOrigin.startsWith('http://127.0.0.1');

const connectSrc = [
  "'self'",
  ...(apiOrigin ? [apiOrigin] : []),
  ...(!isProd || isLocalApi ? ['http://localhost:*', 'http://127.0.0.1:*'] : [])
].join(' ');

/**
 * NOTE ON `'unsafe-inline'` IN NEXT.JS 14 STATIC APP ROUTER:
 * Next.js statically prerendered App Router pages embed inline hydration scripts and inline styles.
 * Enforcing a script nonce here without dynamic per-request middleware SSR (`force-dynamic`) breaks static bundles.
 * All other attack vectors (object embeds, framing, base-uri hijacking, arbitrary connect targets) are locked down.
 */
const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "worker-src 'self'",
  `connect-src ${connectSrc}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd && apiOrigin && apiOrigin.startsWith('https://') ? ['upgrade-insecure-requests'] : [])
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: cspDirectives },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(isProd && !isLocalApi
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
    : [])
];

const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@bhan-mindmatrix/shared'],
  env: {
    NEXT_PUBLIC_APP_NAME: 'BHAN MINDMATRIX',
    NEXT_PUBLIC_APP_TAGLINE: 'Explore. Think. Discover. Grow.'
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders
      }
    ];
  }
};

module.exports = nextConfig;
