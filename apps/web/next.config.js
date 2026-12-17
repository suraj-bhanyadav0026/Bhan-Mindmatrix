/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

function isLocalOrigin(origin) {
  if (!origin) return false;
  return (
    origin.startsWith('http://localhost') ||
    origin.startsWith('http://127.0.0.1') ||
    origin.startsWith('https://localhost') ||
    origin.startsWith('https://127.0.0.1')
  );
}

function resolveBackendOrigin(rawOrigin) {
  if (!rawOrigin || !rawOrigin.trim()) return null;
  const parsed = new URL(rawOrigin.trim());
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Invalid BACKEND_API_ORIGIN protocol: ${parsed.protocol}`);
  }
  return parsed.origin;
}

function resolveApiUrlInfo(rawUrl) {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) {
    return { isRelative: false, origin: 'http://localhost:5001' };
  }
  if (trimmed.startsWith('/')) {
    return { isRelative: true, origin: null };
  }
  try {
    return { isRelative: false, origin: new URL(trimmed).origin };
  } catch {
    return { isRelative: false, origin: null };
  }
}

const backendApiOrigin = resolveBackendOrigin(process.env.BACKEND_API_ORIGIN);
const apiUrlInfo = resolveApiUrlInfo(process.env.NEXT_PUBLIC_API_URL);

const isLocalDirectApi = !apiUrlInfo.isRelative && (!apiUrlInfo.origin || isLocalOrigin(apiUrlInfo.origin));
const isLocalProxyTarget = apiUrlInfo.isRelative && Boolean(backendApiOrigin && isLocalOrigin(backendApiOrigin));
const isLocalEnvironment = isLocalDirectApi || isLocalProxyTarget;

const connectSrc = [
  "'self'",
  ...(!apiUrlInfo.isRelative && apiUrlInfo.origin ? [apiUrlInfo.origin] : []),
  ...(!isProd || isLocalDirectApi ? ['http://localhost:*', 'http://127.0.0.1:*'] : [])
].join(' ');

const shouldEmitHttpsDirectives =
  isProd &&
  !isLocalEnvironment &&
  (apiUrlInfo.isRelative || (apiUrlInfo.origin !== null && apiUrlInfo.origin.startsWith('https://')));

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
  ...(shouldEmitHttpsDirectives ? ['upgrade-insecure-requests'] : [])
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: cspDirectives },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(shouldEmitHttpsDirectives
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
  async rewrites() {
    if (!backendApiOrigin) {
      return [];
    }
    return [
      {
        source: '/api/v1/:path*',
        destination: `${backendApiOrigin}/api/v1/:path*`
      }
    ];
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
