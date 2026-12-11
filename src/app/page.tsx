import HomeClient from "./HomeClient";
import { getHomePage } from "@/api/homePage";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import { Metadata } from "next";

// Title, description and social tags come from the root layout's defaults.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// Helper function to check if data is fallback
function isFallbackData(data: any): boolean {
  return data?.documentId === "fallback";
}

export default async function Home() {
  const homePageData = await getHomePage();

  // getHomePage returns placeholder content when Strapi can't be reached.
  // Don't render it (or an error message) with a 200: this page is prerendered
  // at deploy time, so whatever it renders is what Google indexes until the
  // next deploy. Throwing fails the build instead (the current deployment
  // stays live), and at runtime gives a 500, which crawlers treat as
  // temporary. Visitors see the connection-error page from error.tsx.
  if (isFallbackData(homePageData.data)) {
    throw new Error('Strapi unavailable: home page content could not be loaded');
  }

  return (
    <ErrorBoundary>
      <div className="relative h-screen overflow-hidden">
        <HomeClient homePageData={homePageData} />
      </div>
    </ErrorBoundary>
  );
}
