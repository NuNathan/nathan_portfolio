import type { NextConfig } from "next";

// Where Strapi serves uploads (e.g. https://strapi-lr2l4wdm.binarybridges.ca in
// production, http://localhost:1339 locally). next/image may only optimize
// images from this host.
const strapiMedia = process.env.STRAPI_MEDIA_URL ? new URL(process.env.STRAPI_MEDIA_URL) : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      ...(strapiMedia
        ? [{
            protocol: strapiMedia.protocol.replace(':', '') as 'http' | 'https',
            hostname: strapiMedia.hostname,
            port: strapiMedia.port,
          }]
        : []),
      {
        protocol: 'https',
        hostname: 'nathan.binarybridges.ca',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Strapi upload URLs are content-hashed (a new upload gets a new URL),
    // so optimized images can be cached for a year.
    minimumCacheTTL: 31536000,
  },
  // Enable compression
  compress: true,
  // Security and SEO headers.
  // Page caching is deliberately left to Next.js: the blog/projects pages are
  // dynamic (always fresh data and view counts) and the static pages are cached
  // by the CDN until the next deploy. Don't add Cache-Control rules for pages
  // or /api here: they would serve stale content.
  async headers() {
    return [
      // Global security headers
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
          },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; " +
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://app.rybbit.io https://va.vercel-scripts.com https://vercel.live; " +
              "style-src 'self' 'unsafe-inline'; " +
              "font-src 'self'; " +
              // Post bodies load images straight from Strapi. Any https host is
              // already allowed; a plain-http Strapi (local dev) must be listed.
              `img-src 'self' data: https: blob:${strapiMedia?.protocol === 'http:' ? ` ${strapiMedia.origin}` : ''}; ` +
              "connect-src 'self' https://app.rybbit.io https://vitals.vercel-insights.com https://vercel.live; " +
              "frame-ancestors 'none'; " +
              "object-src 'none'; " +
              "base-uri 'self';"
          }
        ],
      },
      {
        source: '/robots.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600'
          }
        ]
      },
      {
        source: '/sitemap.xml',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600'
          }
        ]
      }
    ]
  },
  // Redirects for SEO
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      {
        source: '/portfolio',
        destination: '/projects',
        permanent: true,
      },
      {
        source: '/contact',
        destination: '/about-me',
        permanent: true,
      },
      // Pages used to live under /main (e.g. /main/blog/<slug>). Permanent
      // redirects keep old links, bookmarks and search results working and
      // tell search engines to move their index to the new URLs.
      {
        source: '/main',
        destination: '/',
        permanent: true,
      },
      {
        source: '/main/:path*',
        destination: '/:path*',
        permanent: true,
      }
    ]
  }
};

export default nextConfig;
