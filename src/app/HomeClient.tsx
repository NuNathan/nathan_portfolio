'use client';

import { useCallback } from "react";
import Circle from "../components/blob/Circle";
import { BouncingCircleProvider } from "@/components/blob/CircleContext";
import Title from "../components/title/Title";
import { HomePageResponse } from "@/api/homePage";

interface HomeClientProps {
  homePageData: HomePageResponse;
}

// Constants for circle generation
const CIRCLE_MARGIN = 150;
const SPEED_RANGE = { min: 0.3, max: 1.0 };
const RADIUS_RANGE = { min: 40, max: 150 };

// Deterministic, random-looking starting values for each circle.
// Positions are 0–1 fractions; Circle maps them onto the real viewport on mount.
const generateDeterministicCircleProps = (index: number) => {
  // Create different seeds for X and Y to ensure independent distribution
  const seedX = index * 9973 + 1009; // Large prime numbers for better distribution
  const seedY = index * 7919 + 2003;
  const seedSpeed = index * 6421 + 3001;

  // Generate pseudo-random values using sine function (deterministic but random-looking)
  const startX = Math.abs(Math.sin(seedX * 0.0001) * 10000) % 1;
  const startY = Math.abs(Math.sin(seedY * 0.0001) * 10000) % 1;
  const randomSpeed = Math.abs(Math.sin(seedSpeed * 0.0001) * 10000) % 1;

  // Generate speed within defined range
  const speedIn = randomSpeed * (SPEED_RANGE.max - SPEED_RANGE.min) + SPEED_RANGE.min;

  return { startX, startY, speedIn };
};

export default function HomeClient({ homePageData }: HomeClientProps) {
  // Extract skill tags from home page data
  const skillsData = homePageData.data.skillTags;

  // Functions to emit title hover events for global spotlight
  const mouseEnter = useCallback(() => {
    window.dispatchEvent(new CustomEvent('titleHover', { detail: { hovering: true } }));
  }, [])
  const mouseLeave = useCallback(() => {
    window.dispatchEvent(new CustomEvent('titleHover', { detail: { hovering: false } }));
  }, [])

  return (
    <>
      <BouncingCircleProvider>
        <div className="relative h-full overflow-hidden">
          {/* Dynamic circles generated from skills data */}
          {skillsData.map((skill, index) => {
            const circleProps = generateDeterministicCircleProps(index);
            // Scale skillLevel to reasonable circle sizes within defined range
            const scaledRadius = Math.min(
              Math.max(skill.skillLevel / 2, RADIUS_RANGE.min),
              RADIUS_RANGE.max
            );

            return (
              <Circle
                key={skill.id}
                startX={circleProps.startX}
                startY={circleProps.startY}
                edgeMargin={CIRCLE_MARGIN}
                radius={scaledRadius}
                text={skill.skill}
                speedIn={circleProps.speedIn}
                colour={skill.mainColour}
              />
            );
          })}
        </div>
      </BouncingCircleProvider>
      <Title
        mouseEnter={mouseEnter}
        mouseLeave={mouseLeave}
        hidden={false}
        header={homePageData.data.header}
        subHeader={homePageData.data.subHeader}
        resumeUrl={homePageData.data.resume?.url}
      />
    </>
  );
}
