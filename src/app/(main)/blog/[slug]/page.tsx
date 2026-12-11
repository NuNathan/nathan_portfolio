import BlogDetailServer from './BlogDetailServer';
import BlogDetailClient from './BlogDetailClient';
import { PostData } from '@/api/posts';
import { cache } from 'react';
import { getOGImageUrl, getStrapiPostBySlug as fetchPostBySlug, getStrapiRelatedPosts } from '@/api/strapi';
import { getAboutMe } from '@/api/aboutMe';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import StructuredData from '@/components/seo/StructuredData';
import { PERSON_ID, SITE_NAME, TWITTER_HANDLE, absoluteUrl, truncateDescription } from '@/utils/site';

// Disable all caching for this page
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// generateMetadata and the page both need the post. cache() makes them share
// one Strapi request per render (axios calls aren't deduplicated like fetch).
// The cache only lives for a single request, so every load is still fresh.
// Kept here, not in @/api/strapi, because that module is also imported by
// client components and a top-level cache() call would pull axios into the bundle.
//
// Errors from it are deliberately not caught: if Strapi is unreachable the
// page returns a 500, which crawlers treat as temporary. Turning the error
// into a 404 would tell Google the post is gone and drop it from the index.
const getStrapiPostBySlug = cache(fetchPostBySlug);

const AUTHOR_URL = absoluteUrl('/about-me');

function getTagNames(post: PostData): string[] {
  return post.tags?.map((tag: any) => tag.text || tag.skill).filter(Boolean) || [];
}

function generateKeywords(post: PostData): string[] {
  if (post.seoKeywords) {
    return [
      'Nathan Campbell',
      ...post.seoKeywords.split(',').map(k => k.trim()).filter(k => k.length > 0),
      'Technical Article',
      'Blog Post'
    ];
  }

  return [
    'Nathan Campbell',
    post.title,
    ...getTagNames(post),
    'Technical Article',
    'Blog Post',
    'Software Engineering',
    'Web Development'
  ];
}

// When the post was written. Not updatedAt/publishedAt: Strapi's view counter
// used to republish the post on every view, so on older posts those only say when it
// was last viewed.
function getPostDate(post: PostData): string | undefined {
  const raw = post.completionDate || post.createdAt;
  return raw ? new Date(raw).toISOString() : undefined;
}

function countWords(html: string | undefined): number | undefined {
  if (!html) return undefined;
  return html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
}

// Generate metadata for individual blog posts
export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getStrapiPostBySlug(slug);

  if (!post) {
    return { title: 'Post Not Found' };
  }

  const description = truncateDescription(post.description || `${post.title}, a technical write-up by Nathan Campbell.`);
  const path = `/blog/${slug}`;
  // Post images come in any size, so only the fallback image (1200x630) states its dimensions.
  const images = post.img
    ? [{ url: post.img, alt: post.title }]
    : [{ url: getOGImageUrl('og-image'), width: 1200, height: 630, alt: post.title }];

  return {
    // The root layout's template appends " | Nathan Campbell".
    title: post.title,
    description,
    keywords: generateKeywords(post),
    authors: [{ name: 'Nathan Campbell', url: AUTHOR_URL }],
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'article',
      locale: 'en_US',
      siteName: SITE_NAME,
      url: path,
      title: post.title,
      description,
      publishedTime: getPostDate(post),
      authors: [AUTHOR_URL],
      section: 'Technology',
      tags: getTagNames(post),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      images: images.map(image => image.url),
      creator: TWITTER_HANDLE,
    },
  };
}

// Disable static generation since we want no caching
export async function generateStaticParams() {
  // Return empty array to force dynamic rendering for all blog posts
  return [];
}

// Function to get author headshot from about-me data
async function getAuthorHeadshot(): Promise<string | null> {
  try {
    const response = await getAboutMe();
    const headshot = response.data?.headshot;
    return headshot?.url || null;
  } catch (error) {
    console.error('Error fetching author headshot:', error);
    return null;
  }
}

export default async function BlogDetailPage(props: unknown) {
  const { slug } = await (props as { params: Promise<{ slug: string }> }).params;

  const post = await getStrapiPostBySlug(slug);

  // Only a post that doesn't exist is a 404 (errors propagate, see above)
  if (!post) {
    notFound();
  }

  // Fetch the author headshot (only if needed) and related posts in parallel
  const needsHeadshot = !!post.author && (!post.author.avatar || post.author.avatar === '');
  const [headshot, relatedPosts] = await Promise.all([
    needsHeadshot ? getAuthorHeadshot() : Promise.resolve(null),
    // Returns [] on failure, so it can't take the post down
    getStrapiRelatedPosts(slug, post.tags || []),
  ]);
  if (needsHeadshot) {
    post.author.avatar = headshot || '';
  }

  const postData: PostData = post;
  const postUrl = absoluteUrl(`/blog/${slug}`);
  const datePublished = getPostDate(post);
  const tags = getTagNames(post);
  const wordCount = countWords(post.content);

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${postUrl}#article`,
    "headline": post.title,
    "description": post.description,
    ...(post.img ? { "image": [post.img] } : {}),
    ...(datePublished ? { "datePublished": datePublished } : {}),
    "author": {
      "@type": "Person",
      "@id": PERSON_ID,
      "name": "Nathan Campbell",
      "url": AUTHOR_URL
    },
    "publisher": { "@id": PERSON_ID },
    "mainEntityOfPage": postUrl,
    "url": postUrl,
    ...(tags.length > 0 ? { "keywords": tags.join(', ') } : {}),
    ...(wordCount ? { "wordCount": wordCount } : {}),
    "articleSection": "Technology",
    "inLanguage": "en"
  };

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": absoluteUrl('/') },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": absoluteUrl('/blog') },
      { "@type": "ListItem", "position": 3, "name": post.title }
    ]
  };

  return (
    <>
      <StructuredData data={articleData} />
      <StructuredData data={breadcrumbData} />
      <BlogDetailClient slug={slug} />
      <BlogDetailServer slug={slug} postData={postData} relatedPosts={relatedPosts} />
    </>
  );
}
