import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import TopNavigation from "@/components/navigation/TopNavigation";
import GlobalSpotlight from "@/components/spotlight/GlobalSpotlight";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import AnalyticsErrorBoundary from "@/components/error/AnalyticsErrorBoundary";
import GlobalErrorHandler from "@/components/error/GlobalErrorHandler";
import StructuredData from "@/components/seo/StructuredData";
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from "@vercel/analytics/next"
import Script from "next/script";
import { getOGImageUrl, transformImageUrl } from "@/api/strapi";
import { PERSON_ID, SITE_NAME, SITE_URL, TWITTER_HANDLE, WEBSITE_ID } from "@/utils/site";


const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
});

const SITE_DESCRIPTION = "Portfolio of Nathan Campbell, a software developer and University of Calgary Computer Science graduate. Explore his projects, experience, and technical writing.";
const SOCIAL_DESCRIPTION = "Software developer and University of Calgary Computer Science graduate building web, mobile, and AI projects with React, TypeScript, and more.";
const DEFAULT_TITLE = "Nathan Campbell – Software Developer Portfolio";

// Person + WebSite structured data, on every page. Other pages reference the
// Person by its @id (e.g. as the author of a blog post).
function getSiteStructuredData() {
  const headshot = transformImageUrl("/uploads/Headshot_28ebd93e66.JPG");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        "name": "Nathan Campbell",
        "url": SITE_URL,
        "jobTitle": "Software Developer",
        "description": SOCIAL_DESCRIPTION,
        // Only an absolute URL is valid here (it's relative if STRAPI_MEDIA_URL is unset)
        ...(headshot.startsWith("http") ? { "image": headshot } : {}),
        "sameAs": [
          "https://www.linkedin.com/in/nathan--campbell",
          "https://github.com/NuNathan"
        ],
        "knowsAbout": [
          "Software Engineering",
          "Computer Science",
          "Web Development",
          "React",
          "Vue.js",
          "JavaScript",
          "TypeScript",
          "Next.js",
          "Frontend Development",
          "Full Stack Development"
        ],
        "alumniOf": {
          "@type": "CollegeOrUniversity",
          "name": "University of Calgary",
          "url": "https://www.ucalgary.ca"
        }
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        "url": SITE_URL,
        "name": SITE_NAME,
        "alternateName": "Nathan Campbell Portfolio",
        "inLanguage": "en",
        "publisher": { "@id": PERSON_ID }
      }
    ]
  };
}

// Set GOOGLE_SITE_VERIFICATION (the content value of the meta tag Search
// Console gives you) to verify ownership with a meta tag; otherwise no tag is
// rendered and verification can be done through DNS instead.
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Nathan Campbell"
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Nathan Campbell",
    "Software Developer",
    "Software Engineer",
    "Portfolio",
    "React Developer",
    "Vue Developer",
    "Web Development",
    "Computer Science Graduate",
    "University of Calgary",
    "Frontend Developer",
    "Full Stack Developer",
    "JavaScript",
    "TypeScript",
    "Next.js"
  ],
  authors: [{ name: "Nathan Campbell", url: SITE_URL }],
  creator: "Nathan Campbell",
  publisher: "Nathan Campbell",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // The home page's tags. Other pages replace the whole object with their own
  // (see utils/metadata.ts), so these only apply to the home page.
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: getOGImageUrl('og-image'),
        width: 1200,
        height: 630,
        alt: 'Nathan Campbell – Software Developer Portfolio',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: SOCIAL_DESCRIPTION,
    images: [getOGImageUrl('og-image')],
    creator: TWITTER_HANDLE,
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  category: 'technology',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Security Headers - Note: X-Frame-Options removed as it should only be in HTTP headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />

        {/* Structured Data for SEO */}
        <StructuredData data={getSiteStructuredData()} />
      </head>
      <body className={openSans.className}>
        {/** Rybbit and Vercel analytics */}
        <AnalyticsErrorBoundary>
          {/* Loaded once the page is idle so analytics never competes with page content */}
          <Script
            src="https://app.rybbit.io/api/script.js"
            data-site-id="1975"
            strategy="lazyOnload"
          />
          <Analytics />
          <SpeedInsights />
        </AnalyticsErrorBoundary>


        {/** Global error handler */}
        <GlobalErrorHandler />

        {/** Main app content */}
        <ErrorBoundary>
          <AnalyticsErrorBoundary>
            <GlobalSpotlight />
          </AnalyticsErrorBoundary>
          <TopNavigation />
          <main className="">
            {children}
          </main>
        </ErrorBoundary>
      </body>
    </html>
  );
}
