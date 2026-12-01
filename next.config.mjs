import createMDX from '@next/mdx';

const withMDX = createMDX({
  extension: /\.mdx?$/,
});

// External destination for retired /methods (essays now live on the Ghost blog).
const GHOST_APPLIED_AI = 'https://gnowledge-karden.ghost.io/tag/appliedai/';

// Security headers (security review 2026-11-10, item 8). The site loads no
// third-party resources at runtime: fonts are self-hosted by next/font at
// build time and there are no external scripts, styles or analytics.
// 'unsafe-inline' is required for Next's hydration scripts and for the inline
// <style> blocks in next/font, the SVG figures and the API confirmation pages;
// everything else is locked to the site's own origin.
// Dev only: react-refresh evaluates strings; production bundles never do.
// Vercel previews only: the Vercel toolbar loads from vercel.live; production
// and local builds stay locked to 'self'.
const IS_PREVIEW = process.env.VERCEL_ENV === 'preview';
const SCRIPT_SRC =
  process.env.NODE_ENV === 'production'
    ? `script-src 'self' 'unsafe-inline'${IS_PREVIEW ? ' https://vercel.live' : ''}`
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";
const CONNECT_SRC = `connect-src 'self'${IS_PREVIEW ? ' https://vercel.live wss://*.pusher.com' : ''}`;
const FRAME_SRC = `frame-src ${IS_PREVIEW ? 'https://vercel.live' : "'none'"}`;

const SECURITY_HEADERS = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      SCRIPT_SRC,
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      CONNECT_SRC,
      FRAME_SRC,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      'upgrade-insecure-requests',
    ].join('; '),
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  // Note: do NOT reintroduce `output: 'export'` — it breaks the /api/contact route
  // (see docs/VERCEL-DEPLOYMENT-PLAN.md). Server-side rendering must stay enabled.
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],

  async headers() {
    return [{ source: '/(.*)', headers: SECURITY_HEADERS }];
  },

  // 301 redirects for the eight→three route consolidation (spec §3). The old URLs
  // are live/indexed; these preserve inbound links and search equity.
  async redirects() {
    return [
      { source: '/specializations', destination: '/', statusCode: 301 },
      { source: '/approach', destination: '/', statusCode: 301 },
      { source: '/results', destination: '/', statusCode: 301 },
      { source: '/governance', destination: '/', statusCode: 301 },
      { source: '/engagement', destination: '/#engage', statusCode: 301 },
      // /methods now points to the external Ghost Applied AI tag.
      { source: '/methods', destination: GHOST_APPLIED_AI, statusCode: 301 },
    ];
  },
};

export default withMDX(nextConfig);
