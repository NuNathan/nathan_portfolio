'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Whether the ring should switch to its hover style over this element
const isClickableElement = (element: Element): boolean => {
  return (
    element.tagName === 'BUTTON' ||
    element.tagName === 'A' ||
    element.closest('button') !== null ||
    element.closest('a') !== null ||
    element.classList.contains('cursor-pointer') ||
    element.getAttribute('role') === 'button' ||
    (element as HTMLElement).onclick != null ||
    // Specifically detect project slides
    element.closest('.group.cursor-pointer') !== null ||
    (element.classList.contains('group') && element.classList.contains('cursor-pointer'))
  );
};

export default function GlobalSpotlight() {
  const spotlightRef = useRef<HTMLSpanElement | null>(null);
  const [hoveringTitle, setHoveringTitle] = useState(false);
  const [hoveringButton, setHoveringButton] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const pathname = usePathname();

  // Last pointer position, to re-check what's under it after a page change
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  // Mirrors hoveringButton so per-mousemove updates only re-render on a change
  const hoveringButtonRef = useRef(false);

  const updateButtonHover = useCallback((target: EventTarget | Element | null) => {
    const next = target instanceof Element && isClickableElement(target);
    if (hoveringButtonRef.current !== next) {
      hoveringButtonRef.current = next;
      setHoveringButton(next);
    }
  }, []);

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
      lastPointRef.current = { x: e.clientX, y: e.clientY };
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

  // Track whether the pointer is over something clickable. This is decided
  // from whatever is under the pointer on every move, not by pairing
  // mouseover with mouseout: an element that disappears while hovered (a link
  // clicked to navigate, cards re-rendered by a search) never gets a
  // mouseout, which used to leave the ring stuck in its hover style.
  useEffect(() => {
    if (!isDesktop) return;

    const handlePointer = (e: MouseEvent) => updateButtonHover(e.target);
    // relatedTarget is null when the pointer leaves the window
    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) updateButtonHover(null);
    };

    document.addEventListener('mouseover', handlePointer);
    document.addEventListener('mousemove', handlePointer, { passive: true });
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      document.removeEventListener('mouseover', handlePointer);
      document.removeEventListener('mousemove', handlePointer);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, [isDesktop, updateButtonHover]);

  // After navigating, the page under a still pointer has changed but no mouse
  // event fires, so check what's under it now. The home title can't still be
  // hovered either (its mouseleave never fires once it's gone).
  useEffect(() => {
    setHoveringTitle(false);
    if (!isDesktop) return;

    const frame = requestAnimationFrame(() => {
      const point = lastPointRef.current;
      updateButtonHover(point ? document.elementFromPoint(point.x, point.y) : null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, isDesktop, updateButtonHover]);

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
