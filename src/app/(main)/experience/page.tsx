import Timeline from "@/components/experience/Timeline";
import { getExperiencePage } from "@/api/experiences";
import TechnicalSkills from "@/components/technical-skills/TechnicalSkills";
import { pageMetadata } from "@/utils/metadata";

export const metadata = pageMetadata({
  title: "Work Experience & Technical Skills",
  description: "Nathan Campbell's career timeline: software development roles, internships, and a University of Calgary Computer Science degree, plus his technical skills.",
  path: "/experience",
  ogImage: "experience-og-image",
  ogImageAlt: "Nathan Campbell – Professional Experience",
  keywords: [
    "Nathan Campbell Experience",
    "Software Developer Experience",
    "Professional Timeline",
    "Education Background",
    "University of Calgary",
    "Technical Skills",
    "Work Experience",
    "Software Development Skills",
    "Programming Experience",
    "Internships"
  ],
});

type ExperiencePageData = {
  subHeader: string;
  experiences: Array<{
    type: 'job' | 'school';
    startDate: string;
    endDate: string | null;
    current: boolean;
    description: string;
    title?: string;
    company?: string;
    location?: string;
    school?: string;
    degree?: string;
    gpa?: string;
  }>;
  skillCategories: Array<{
    category: string;
    icon: string;
    color: string;
    skills: Array<{
      id: number;
      documentId: string;
      skill: string;
      mainColour: string;
      skillLevel: number;
      createdAt: string;
      updatedAt: string;
      publishedAt: string;
    }>;
  }>;
};

export default async function Experience() {
  // Throws if Strapi can't be reached, so an empty timeline is never
  // prerendered and indexed (see getExperiencePage).
  const pageData: ExperiencePageData = await getExperiencePage();

  return (
    <div className="min-h-screen bg-[#f6f9fc] px-4 sm:px-6 py-8 sm:py-12 mb-24">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12 sm:mb-16">
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            {pageData.subHeader}
          </p>
        </div>
        
        {/* Timeline Section */}
        <Timeline data={{ experiences: pageData.experiences }} />

        {/* Technical Skills Section */}
        {pageData.skillCategories && pageData.skillCategories.length > 0 && (
          <TechnicalSkills skillCategories={pageData.skillCategories} />
        )}
      </div>
    </div>
  );
}
