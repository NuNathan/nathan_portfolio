import type { Metadata } from 'next';
import { getOGImageUrl } from '@/api/strapi';
import { SITE_NAME, TWITTER_HANDLE } from './site';

interface PageMetadataInput {
  /** Page title; the root layout's template appends " | Nathan Campbell". */
  title: string;
  /** At most ~160 characters, or search results cut it off. */
  description: string;
  /** Path of the page, e.g. "/projects". Resolved against metadataBase. */
  path: string;
  /** Key understood by getOGImageUrl. The images are 1200x630. */
  ogImage: string;
  ogImageAlt: string;
  type?: 'website' | 'profile';
  keywords?: string[];
}

// A page's openGraph/twitter objects replace the root layout's entirely rather
// than merging with them, so each page gets the full set here.
export function pageMetadata({
  title,
  description,
  path,
  ogImage,
  ogImageAlt,
  type = 'website',
  keywords,
}: PageMetadataInput): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const image = getOGImageUrl(ogImage);

  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: 'en_US',
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: ogImageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
      creator: TWITTER_HANDLE,
    },
  };
}
