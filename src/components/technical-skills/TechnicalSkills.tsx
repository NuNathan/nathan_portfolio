'use client';

import { useEffect, useRef, useState } from 'react';
import './technicalSkills.css';

interface SkillData {
  id: number;
  documentId: string;
  skill: string;
  mainColour: string;
  skillLevel: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

interface SkillCategory {
  category: string;
  icon: string;
  color: string;
  skills: SkillData[];
}

interface TechnicalSkillsProps {
  skillCategories?: SkillCategory[];
}

/**
 * One colour family per category, so each row reads as a group. Within a row,
 * size follows skillLevel and the shade steps with it: bigger and darker means
 * used more. Each shade carries its own text colour (all at least 4.5:1).
 */
const LEVEL_MIN = 40;
const LEVEL_MAX = 160;
const SIZE_MIN = 68;
const SIZE_MAX = 124;

type Shade = { bg: string; text: string };
const FAMILIES: { tint: string; ink: string; shades: [Shade, Shade, Shade] }[] = [
  { tint: '#e2f4ef', ink: '#0f4741', shades: [{ bg: '#145952', text: '#ffffff' }, { bg: '#2a8273', text: '#ffffff' }, { bg: '#93dac7', text: '#0f4741' }] }, // teal
  { tint: '#fdf1d8', ink: '#7a4600', shades: [{ bg: '#8f5200', text: '#ffffff' }, { bg: '#f2a93b', text: '#3d2300' }, { bg: '#f9cd73', text: '#5c3500' }] }, // saffron
  { tint: '#e8ebfb', ink: '#24306f', shades: [{ bg: '#2f3f96', text: '#ffffff' }, { bg: '#5263bd', text: '#ffffff' }, { bg: '#b3bdf2', text: '#24306f' }] }, // indigo
  { tint: '#f8e8f3', ink: '#5c2050', shades: [{ bg: '#7a2f68', text: '#ffffff' }, { bg: '#a3488c', text: '#ffffff' }, { bg: '#e5b0d6', text: '#5c2050' }] }, // plum
];

function shadeFor(shades: [Shade, Shade, Shade], level: number): Shade {
  if (level >= 120) return shades[0];
  if (level >= 80) return shades[1];
  return shades[2];
}

function levelRatio(level: number): number {
  const clamped = Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, level || LEVEL_MIN));
  return (clamped - LEVEL_MIN) / (LEVEL_MAX - LEVEL_MIN);
}

/** Same scale as the home page balls: skillLevel decides the size. */
function diameter(level: number): number {
  return Math.round(SIZE_MIN + levelRatio(level) * (SIZE_MAX - SIZE_MIN));
}

/** Shrink the label so its longest word fits inside the circle. */
function fontSize(label: string, size: number): number {
  const longest = Math.max(...label.split(/\s+/).map(word => word.length), 1);
  const fit = (size * 0.8) / (longest * 0.6);
  return Math.round(Math.max(10, Math.min(size * 0.17, fit, 16)) * 10) / 10;
}

type DropState = 'static' | 'armed' | 'dropped';

export default function TechnicalSkills({ skillCategories }: TechnicalSkillsProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<DropState>('static');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    setState('armed');
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setState('dropped');
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!skillCategories || skillCategories.length === 0) {
    return null;
  }

  let order = 0;

  return (
    <section ref={ref} className={`skills skills--${state} mt-24 sm:mt-28`} aria-labelledby="skills-heading">
      <h2 id="skills-heading" className="text-3xl font-bold text-[#1f2a37]">
        Technical skills
      </h2>
      <p className="mt-2 max-w-[60ch] text-[15px] text-[#5b6675]">
        Bigger, darker circles are the tools I use most.
      </p>

      <div className="mt-8 space-y-4">
        {skillCategories.map((category, index) => {
          const family = FAMILIES[index % FAMILIES.length];
          const skills = [...(category.skills || [])].sort((a, b) => (b.skillLevel || 0) - (a.skillLevel || 0));

          return (
            <div
              key={category.category}
              className="grid gap-5 rounded-3xl px-5 py-6 sm:px-7 sm:py-7 md:grid-cols-[10rem_1fr] md:items-start md:gap-8"
              style={{ backgroundColor: family.tint }}
            >
              <h3
                className="flex items-center gap-2.5 text-lg font-bold md:pt-4"
                style={{ color: family.ink }}
              >
                {category.icon && (
                  <span className="text-xl" aria-hidden="true">
                    {category.icon}
                  </span>
                )}
                {category.category}
              </h3>

              <ul className="flex flex-wrap items-end gap-2.5 sm:gap-3">
                {skills.map(skill => {
                  const shade = shadeFor(family.shades, skill.skillLevel || 0);
                  const size = diameter(skill.skillLevel);
                  const delay = order++ * 35;

                  return (
                    <li
                      key={skill.id}
                      className="skill-ball flex shrink-0 items-center justify-center rounded-full p-1.5 text-center font-semibold leading-tight"
                      style={{
                        width: `calc(${size}px * var(--ball-scale))`,
                        height: `calc(${size}px * var(--ball-scale))`,
                        backgroundColor: shade.bg,
                        color: shade.text,
                        fontSize: `max(10px, calc(${fontSize(skill.skill, size)}px * var(--ball-scale)))`,
                        ['--drop-delay' as string]: `${delay}ms`,
                      }}
                    >
                      {skill.skill}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
