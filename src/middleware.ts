import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// List of blocked user agents (AI crawlers and scrapers)
const blockedUserAgents = [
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
  'FacebookBot',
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
]

// Allowed search engine bots
const allowedBots = [
  'Googlebot',
  'Bingbot',
  'Slurp',
  'DuckDuckBot',
  'Baiduspider',
  'YandexBot',
  'facebookexternalhit',
  'Twitterbot',
  'LinkedInBot'
]

// Lowercased once at load instead of on every request
const blockedPatterns = blockedUserAgents.map(bot => bot.toLowerCase())
const allowedPatterns = allowedBots.map(bot => bot.toLowerCase())

// Only blocks unwanted bots. Security headers (including the CSP) are set in
// next.config.ts so they don't need to be added here on every request.
export function middleware(request: NextRequest) {
  const userAgent = (request.headers.get('user-agent') || '').toLowerCase()

  // Check if the user agent contains any blocked patterns
  const isBlockedBot = blockedPatterns.some(bot => userAgent.includes(bot))

  // Block AI crawlers and scrapers but allow search engines
  if (isBlockedBot && !allowedPatterns.some(bot => userAgent.includes(bot))) {
    console.log('Blocked bot detected:', userAgent)
    return new NextResponse('Access Denied - Bot Protection Active', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain',
      }
    })
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files - allow search engines)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - robots.txt (robots file)
     * - sitemap.xml (sitemap file)
     */
    '/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
}
