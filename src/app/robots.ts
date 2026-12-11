import { MetadataRoute } from 'next'
import { absoluteUrl } from '@/utils/site'

// Keep the blocked lists in sync with src/middleware.ts, which turns these
// crawlers away with a 403 in case they ignore robots.txt.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Block AI training crawlers and AI search/answer bots.
      // (Google-Extended only controls Gemini training; it doesn't affect
      // Google Search or AI Overviews, which use Googlebot.)
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'CCBot',
          'anthropic-ai',
          'Claude-Web',
          'PerplexityBot',
          'YouBot',
          'Meta-ExternalAgent',
          'Meta-ExternalFetcher',
          'OAI-SearchBot',
          'ChatGPT',
          'Google-Extended',
          'Applebot-Extended',
          'FacebookBot'
        ],
        disallow: '/',
      },
      // Block SEO-tool crawlers, scrapers and archivers
      {
        userAgent: [
          'SemrushBot',
          'AhrefsBot',
          'MJ12bot',
          'DotBot',
          'BLEXBot',
          'DataForSeoBot',
          'PetalBot',
          'MegaIndex',
          'SeznamBot',
          'Mail.RU_Bot',
          'ia_archiver',
          'Wayback',
          'archive.org_bot'
        ],
        disallow: '/',
      },
      // Everyone else, including Googlebot, Bingbot and social link previews.
      // Only the API is off limits; pages, scripts and images (/_next/static,
      // /_next/image) must stay crawlable so Google can render pages and index images.
      {
        userAgent: '*',
        allow: '/',
        disallow: '/api/',
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
