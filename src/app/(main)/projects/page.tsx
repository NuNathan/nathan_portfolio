import ProjectsClient from './ProjectsClient';
import ProjectImpact from "@/components/project-impact/ProjectImpact";
import CallToAction from "@/components/call-to-action/CallToAction";
import { PostData } from "@/api/posts";
import { getStrapiPosts } from "@/api/strapi";
import { pageMetadata } from "@/utils/metadata";

export const metadata = pageMetadata({
  title: "Projects – Software Development Portfolio",
  description: "Software projects by Nathan Campbell, from mobile apps to machine learning and hardware, built with React, TypeScript, C++ and more. Demos, code, and write-ups.",
  path: "/projects",
  ogImage: "projects-og-image",
  ogImageAlt: "Nathan Campbell – Projects Portfolio",
  keywords: [
    "Nathan Campbell Projects",
    "Software Development Portfolio",
    "React Projects",
    "React Native Apps",
    "Machine Learning Projects",
    "Next.js Applications",
    "Web Development",
    "Full Stack Development",
    "TypeScript Projects",
    "Open Source",
    "Live Demos"
  ],
});

// Disable all caching for this page
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Constants
const PROJECT_FETCH_CONFIG = {
  page: 1,
  pageSize: 12,
  type: 'project' as const,
  sortBy: 'latest' as const
};

export default async function Projects() {
  // Fetch initial projects server-side (first page, latest first). Errors are
  // not caught: an empty list served with a 200 could be indexed as the page's
  // content, while a 500 is treated by crawlers as temporary.
  const response = await getStrapiPosts(PROJECT_FETCH_CONFIG);
  const initialProjects: PostData[] = response.data;
  const totalPages = response.meta.pagination.pageCount;
  const totalItems = response.meta.pagination.total;
  return (
    <div className="max-w-7xl mx-auto px-4">
      {/* Header Section */}
      <div className="text-center mb-8 sm:mb-12">
        <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto px-4">
          A comprehensive showcase of my development journey and technical expertise
        </p>
      </div>

      {/* Projects with Search and Pagination */}
      <ProjectsClient
        initialProjects={initialProjects}
        initialTotalPages={totalPages}
        initialTotalItems={totalItems}
      />

      {/* Project Impact Section - Controlled by feature flag TODO */}
      {process.env.NEXT_PUBLIC_SHOW_PROJECT_IMPACT === 'true' && <ProjectImpact />}

      {/* Call to Action Section */}
      <CallToAction />
    </div>
  );
}
