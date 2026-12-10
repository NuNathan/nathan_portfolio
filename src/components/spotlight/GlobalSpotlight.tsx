'use client';

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function GlobalSpotlight() {
  const spotlightRef = useRef<HTMLSpanElement | null>(null);
  const [hoveringTitle, setHoveringTitle] = useState(false);
  const [hoveringButton, setHoveringButton] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const pathname = usePathname();

  // Check if we're on desktop (768px and above)
  useEffect(() => {
    // Ensure we're in the browser before accessing window
    if (typeof window === 'undefined') return;

    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    checkIsDesktop();
    window.addEventListener('resize', checkIsDesktop);
    return () => window.removeEventListener('resize', checkIsDesktop);
  }, []);

  // Mouse tracking effect
  useEffect(() => {
    if (!isDesktop || typeof window === 'undefined') return;

    // Move with transform (compositor-only, no layout) and at most once per frame.
    // The CSS transition on transform provides the trailing smoothing.
    let frameId = 0;
    let x = 0;
    let y = 0;

    const handleMouseMove = (e: MouseEvent) => {
      x = e.clientX - 5;
      y = e.clientY - 5;
      if (frameId) return;
      frameId = requestAnimationFrame(() => {
        frameId = 0;
        const el = spotlightRef.current;
        if (!el) return;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.style.opacity = '1';
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isDesktop]);

  // Listen for title hover events from home page
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleTitleHover = (event: CustomEvent) => {
      setHoveringTitle(event.detail.hovering);
    };

    window.addEventListener('titleHover', handleTitleHover as EventListener);
    return () => window.removeEventListener('titleHover', handleTitleHover as EventListener);
  }, []);

  // Listen for button hover events globally
  useEffect(() => {
    if (!isDesktop) return;

    const isClickableElement = (element: HTMLElement): boolean => {
      return (
        element.tagName === 'BUTTON' ||
        element.tagName === 'A' ||
        element.closest('button') !== null ||
        element.closest('a') !== null ||
        element.classList.contains('cursor-pointer') ||
        element.getAttribute('role') === 'button' ||
        element.onclick !== null ||
        // Specifically detect project slides
        element.closest('.group.cursor-pointer') !== null ||
        (element.classList.contains('group') && element.classList.contains('cursor-pointer'))
      );
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (isClickableElement(target)) {
        setHoveringButton(true);
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (isClickableElement(target)) {
        setHoveringButton(false);
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, [isDesktop]);

  // Don't render on mobile/tablet
  if (!isDesktop) return null;

  // Determine spotlight size and appearance
  const getSpotlightClasses = () => {
    if (hoveringButton) {
      return "w-[50px] h-[50px] border-[1.5px] border-black bg-[rgba(20,89,82,0.2)]";
    }
    if (hoveringTitle && pathname === '/') {
      return "w-[200px] h-[200px] bg-white mix-blend-overlay ";
    }
    return "w-[65px] h-[65px] bg-white/10 border-[1.5px] border-black";
  };



  return (
    <span
      ref={spotlightRef}
      className={`pointer-events-none fixed top-0 left-0 z-50 opacity-0 ${getSpotlightClasses()} -translate-x-1/2 -translate-y-1/2 rounded-full transition-[width,height,background-color,border-color,opacity,transform,translate] duration-200 ease-out will-change-transform`}
      // style={{ border: getSpotlightBorder() }}
    />
  );
}
