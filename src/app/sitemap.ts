import { MetadataRoute } from 'next'
import { strapiGet } from '@/utils/api-client'
import { absoluteUrl } from '@/utils/site'

// Regenerate at most once an hour, so new posts appear without a redeploy.
// (Without this the sitemap is built once at deploy time.)
export const revalidate = 3600;

const PAGE_SIZE = 100; // Strapi's default maximum page size

interface SitemapPost {
  slug?: string;
  type?: 'project' | 'blog';
  completionDate?: string;
  createdAt?: string;
}

// When a post was written. Not updatedAt/publishedAt: Strapi's view counter
// used to republish a post on every view, so on older posts those only say when it was
// last viewed, and a lastmod that changes constantly is one Google learns to ignore.
function postDate(post: SitemapPost): Date | undefined {
  const raw = post.completionDate || post.createdAt;
  return raw ? new Date(raw) : undefined;
}

function latest(dates: Array<Date | undefined>): Date | undefined {
  const valid = dates.filter((d): d is Date => d instanceof Date && !isNaN(d.getTime()));
  return valid.length ? new Date(Math.max(...valid.map(d => d.getTime()))) : undefined;
}

function toDate(value: unknown): Date | undefined {
  return typeof value === 'string' ? new Date(value) : undefined;
}

async function getAllPosts(): Promise<SitemapPost[]> {
  const posts: SitemapPost[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams({
      'fields[0]': 'slug',
      'fields[1]': 'type',
      'fields[2]': 'completionDate',
      'fields[3]': 'createdAt',
      'pagination[page]': String(page),
      'pagination[pageSize]': String(PAGE_SIZE),
    });
    const response = await strapiGet(`/posts?${params.toString()}`);
    posts.push(...(response.data?.data || []));
    const pageCount = response.data?.meta?.pagination?.pageCount ?? 1;
    if (page >= pageCount) return posts;
  }
}

// Last edit of a Strapi single type (these aren't touched by the view counter).
// Related entries count too: editing a job updates the experience entry, not
// the experience page.
async function getSingleTypeUpdatedAt(endpoint: string): Promise<Date | undefined> {
  const response = await strapiGet(endpoint);
  const data = response.data?.data;
  if (!data) return undefined;
  const related = Object.values(data)
    .filter(Array.isArray)
    .flat()
    .map((entry: any) => toDate(entry?.updatedAt));
  return latest([toDate(data.updatedAt), ...related]);
}

// A failed lookup leaves lastmod out (it's optional) rather than failing the
// whole sitemap or guessing a date.
async function settle<T>(promise: Promise<T>, label: string): Promise<T | undefined> {
  try {
    return await promise;
  } catch (error) {
    console.warn(`Sitemap: could not load ${label}:`, error instanceof Error ? error.message : error);
    return undefined;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, homeUpdated, aboutUpdated, experienceUpdated] = await Promise.all([
    settle(getAllPosts(), 'posts'),
    settle(getSingleTypeUpdatedAt('/home-page?fields[0]=updatedAt'), 'home page'),
    settle(getSingleTypeUpdatedAt('/about-me?fields[0]=updatedAt'), 'about page'),
    settle(getSingleTypeUpdatedAt(
      '/experience-page?fields[0]=updatedAt' +
      '&populate[experiences][fields][0]=updatedAt' +
      '&populate[skill_categories][fields][0]=updatedAt'
    ), 'experience page'),
  ]);

  const postList = (posts || []).filter(
    (post): post is SitemapPost & { slug: string } => typeof post.slug === 'string' && post.slug.length > 0
  );

  // The listing pages change when a post is added
  const blogUpdated = latest(postList.map(postDate));
  const projectsUpdated = latest(postList.filter(post => post.type === 'project').map(postDate));

  const entry = (path: string, lastModified?: Date): MetadataRoute.Sitemap[number] =>
    lastModified ? { url: absoluteUrl(path), lastModified } : { url: absoluteUrl(path) };

  return [
    entry('/', homeUpdated),
    entry('/about-me', aboutUpdated),
    entry('/projects', projectsUpdated),
    entry('/experience', experienceUpdated),
    entry('/blog', blogUpdated),
    ...postList.map(post => entry(`/blog/${post.slug}`, postDate(post))),
  ];
}
