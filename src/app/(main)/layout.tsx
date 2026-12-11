'use client'

import { usePathname } from "next/navigation"
import './index.css'

export default function MainLayout({
    children
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    // Route configuration - easier to maintain
    const routes = {
        "/projects": "Projects",
        "/about-me": "About Me",
        "/experience": "Work Experience",
        "/blog": "Blog & Insights"
    } as const;

    // Get heading based on current route
    const getHeading = () => {
        if (routes[pathname as keyof typeof routes]) {
            return routes[pathname as keyof typeof routes];
        }
        // Blog detail pages don't need the large heading
        if (pathname.startsWith("/blog/")) {
            return "";
        }
        return "Err";
    };

    const heading = getHeading();

    return (
        <div className="relative min-h-screen pt-16 bg-light">
            {heading && (
                <div className="flex items-center justify-center -mb-8 overflow-visible px-4">
                    {/* The page's main heading. A flex item, so it lays out exactly like the span it replaced. */}
                    <h1
                        style={{fontFamily: 'Open Sans', fontWeight: '700', lineHeight: '1.3',}}
                        className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-gradient-header leading-none text-center"
                    >
                        {heading}
                    </h1>
                </div>
            )}
            <div className={pathname === "/projects" || pathname.startsWith("/blog/") ? "py-8" : "mx-4 sm:mx-8 md:mx-[10%] lg:mx-[15%]"}>
                {children}
            </div>
        </div>
    )
}
