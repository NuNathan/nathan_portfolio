// components/blob/BouncingCircleContext.tsx
'use client';

import { createContext, useCallback, useContext, useEffect, useRef } from 'react';

export type BouncingCircle = {
  id: string;
  el: HTMLElement;
  radius: number;
  pos: { x: number; y: number; vx: number; vy: number };
};

type CircleContextValue = {
  register: (circle: BouncingCircle) => () => void;
};

const CircleContext = createContext<CircleContextValue>({
  register: () => () => {},
});

// Advance the simulation by `delta` frames (1 = one 60fps frame).
function step(circles: BouncingCircle[], delta: number, screenW: number, screenH: number) {
  // Move + bounce off the screen edges
  for (const c of circles) {
    const p = c.pos;
    p.x += p.vx * delta;
    p.y += p.vy * delta;

    if (p.x - c.radius < 0) {
      p.x = c.radius;
      p.vx = Math.abs(p.vx);
    } else if (p.x + c.radius > screenW) {
      p.x = screenW - c.radius;
      p.vx = -Math.abs(p.vx);
    }

    if (p.y - c.radius < 0) {
      p.y = c.radius;
      p.vy = Math.abs(p.vy);
    } else if (p.y + c.radius > screenH) {
      p.y = screenH - c.radius;
      p.vy = -Math.abs(p.vy);
    }
  }

  // Inter-circle collisions: each pair is handled exactly once per frame
  for (let i = 0; i < circles.length; i++) {
    const a = circles[i];
    const p1 = a.pos;
    for (let j = i + 1; j < circles.length; j++) {
      const b = circles[j];
      const p2 = b.pos;

      const dx = p1.x - p2.x;
      const dy = p1.y - p2.y;
      const minDist = a.radius + b.radius;
      const distSq = dx * dx + dy * dy;
      if (distSq >= minDist * minDist) continue;

      const dist = Math.sqrt(distSq);
      if (dist <= 0.0001) continue;

      // Normalize vector between circles
      const nx = dx / dist;
      const ny = dy / dist;

      // Push each circle apart equally
      const overlap = minDist - dist;
      p1.x += (nx * overlap) / 2;
      p1.y += (ny * overlap) / 2;
      p2.x -= (nx * overlap) / 2;
      p2.y -= (ny * overlap) / 2;

      // Only bounce if the circles are moving toward each other
      const relVelNormal = (p1.vx - p2.vx) * nx + (p1.vy - p2.vy) * ny;
      if (relVelNormal >= 0) continue;

      // Tangent vector
      const tx = -ny;
      const ty = nx;

      // Project velocities onto tangent and normal
      const dpTan1 = p1.vx * tx + p1.vy * ty;
      const dpTan2 = p2.vx * tx + p2.vy * ty;
      const dpNorm1 = p1.vx * nx + p1.vy * ny;
      const dpNorm2 = p2.vx * nx + p2.vy * ny;

      // Equal mass collision: swap normal components
      p1.vx = tx * dpTan1 + nx * dpNorm2;
      p1.vy = ty * dpTan1 + ny * dpNorm2;
      p2.vx = tx * dpTan2 + nx * dpNorm1;
      p2.vy = ty * dpTan2 + ny * dpNorm1;
    }
  }
}

// Write positions to the DOM. Writes only (no layout reads), so the browser
// never has to recalculate styles mid-frame.
function paint(circles: BouncingCircle[]) {
  for (const c of circles) {
    c.el.style.transform = `translate(${c.pos.x}px, ${c.pos.y}px)`;
  }
}

export const BouncingCircleProvider = ({ children }: { children: React.ReactNode }) => {
  const circles = useRef<BouncingCircle[]>([]);
  const reducedMotion = useRef(false);

  const register = useCallback((circle: BouncingCircle) => {
    circles.current.push(circle);
    // Place it immediately so it never flashes at (0, 0) before the first frame
    // (and so it still appears when the loop is not running for reduced motion)
    paint([circle]);
    return () => {
      circles.current = circles.current.filter(c => c.id !== circle.id);
    };
  }, []);

  // A single animation loop for every circle
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = motionQuery.matches;

    let frameId = 0;
    let lastTime = performance.now();

    const animate = (time: number) => {
      // Normalize to 60fps; clamp so a backgrounded tab doesn't jump on return
      const delta = Math.min((time - lastTime) / 16.67, 2);
      lastTime = time;

      step(circles.current, delta, window.innerWidth, window.innerHeight);
      paint(circles.current);
      frameId = requestAnimationFrame(animate);
    };

    const start = () => {
      if (reducedMotion.current || frameId) return;
      lastTime = performance.now();
      frameId = requestAnimationFrame(animate);
    };
    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
      if (e.matches) stop();
      else start();
    };

    motionQuery.addEventListener('change', onMotionChange);
    start();

    return () => {
      stop();
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <CircleContext.Provider value={{ register }}>
      {children}
    </CircleContext.Provider>
  );
};

export const useBouncingCircles = () => useContext(CircleContext);
