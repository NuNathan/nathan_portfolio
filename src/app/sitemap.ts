import { MetadataRoute } from 'next'
import axios from 'axios'

// Configuration
const STRAPI_URL = process.env.STRAPI_API_URL;
const STRAPI_TOKEN = process.env.STRAPI_TOKEN;
const BASE_URL = 'https://nathan.binarybridges.ca';
const MAX_POSTS_FOR_SITEMAP = 100;

// Type for blog post data
interface BlogPost {
  slug?: string;
  updatedAt?: string;
  publishedAt?: string;
}

// Function to fetch all blog posts for sitemap
async function getAllBlogPosts(): Promise<BlogPost[]> {
  if (!STRAPI_URL || !STRAPI_TOKEN) {
    console.warn('Sitemap: Missing Strapi configuration, skipping blog posts');
    return [];
  }

  try {
    const queryParams = new URLSearchParams({
      'fields[0]': 'slug',
      'fields[1]': 'updatedAt',
      'fields[2]': 'publishedAt',
      'pagination[pageSize]': MAX_POSTS_FOR_SITEMAP.toString(),
      'sort[0]': 'updatedAt:desc'
    });

    const response = await axios.get(`${STRAPI_URL}/posts?${queryParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${STRAPI_TOKEN}`,
      },
      timeout: 5000, // Reduced timeout for faster failure
    });

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const posts = response.data?.data || [];
    console.log(`Sitemap: Successfully fetched ${posts.length} blog posts`);
    return posts;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.warn(`Sitemap: API error - ${error.code || error.response?.status}: ${error.message}`);
    } else {
      console.warn('Sitemap: Unexpected error fetching blog posts:', error);
    }
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const currentDate = new Date().toISOString();

  // Static pages configuration - these always work
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/main/about-me`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/main/projects`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/main/experience`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/main/blog`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  try {
    // Try to get dynamic blog posts, but don't fail if it doesn't work
    const blogPosts = await getAllBlogPosts();
    const blogPostPages: MetadataRoute.Sitemap = blogPosts
      .filter((post): post is BlogPost & { slug: string } =>
        Boolean(post.slug && typeof post.slug === 'string')
      )
      .map((post) => ({
        url: `${BASE_URL}/main/blog/${post.slug}`,
        lastModified: post.updatedAt || post.publishedAt || currentDate,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }));

    console.log(`Sitemap: Generated ${staticPages.length} static pages and ${blogPostPages.length} blog post pages`);
    return [...staticPages, ...blogPostPages];
  } catch (error) {
    console.warn('Sitemap: Failed to fetch dynamic content, returning static pages only:', error);
    return staticPages;
  }
}
