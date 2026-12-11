import BlogClient from './BlogClient';
import { PostData } from "@/api/posts";
import { getStrapiPosts } from "@/api/strapi";
import { pageMetadata } from "@/utils/metadata";

export const metadata = pageMetadata({
  title: "Blog – Technical Write-ups",
  description: "Technical articles and project write-ups by Nathan Campbell on how his apps, AI experiments, and hardware projects were designed and built.",
  path: "/blog",
  ogImage: "blog-og-image",
  ogImageAlt: "Nathan Campbell – Technical Blog",
  keywords: [
    "Nathan Campbell Blog",
    "Computer Science Blog",
    "Web Development Articles",
    "Project Write-ups",
    "Programming Insights",
    "Technical Writing",
    "Development Blog",
    "JavaScript Articles",
    "TypeScript Tutorials",
    "Software Development Tips"
  ],
});

// Disable all caching for this page
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Blog() {
  // Fetch initial posts server-side (first page, latest first, all types).
  // Errors are not caught: an empty list served with a 200 could be indexed as
  // the page's content, while a 500 is treated by crawlers as temporary.
  const response = await getStrapiPosts({
    page: 1,
    pageSize: 12,
    sortBy: 'latest'
  });
  const initialPosts: PostData[] = response.data;
  const totalPages = response.meta.pagination.pageCount;
  const totalItems = response.meta.pagination.total;

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8">
      {/* Header Section */}
      <div className="text-center mb-8 sm:mb-12 mt-4 sm:mt-0">
        <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
          Thoughts, tutorials, and insights from my journey in Computer Science
        </p>
      </div>

      {/* Pass server-side data to client component */}
      <BlogClient
        initialPosts={initialPosts}
        initialTotalPages={totalPages}
        initialTotalItems={totalItems}
      />
    </div>
  );
}
