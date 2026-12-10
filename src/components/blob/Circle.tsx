'use client';

import { useId, useLayoutEffect, useRef } from "react";
import { useBouncingCircles } from "./CircleContext";
import { getComplementaryColor, toPastelColor } from "@/utils/colours";

interface Props {
    /** Starting position as a 0–1 fraction of the space inside `edgeMargin` */
    startX?: number;
    startY?: number;
    /** Distance in px from the viewport edges that starting positions stay inside */
    edgeMargin?: number;
    radius?: number;
    speedIn?: number;
    text: string;
    colour?: string;
}

export default function Circle({
    startX = 0.5,
    startY = 0.5,
    edgeMargin = 150,
    radius = 100,
    speedIn = 1,
    text,
    colour,
}: Props) {
    const { register } = useBouncingCircles();
    const ref = useRef<HTMLSpanElement | null>(null);
    const id = useId();
    const size = radius * 2;

    // Register with the shared animation loop on mount. The starting position is
    // computed here (not during render) so it uses the real viewport size.
    // Layout effect so the circle is positioned before the first paint.
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;

        const availableWidth = Math.max(window.innerWidth - 2 * edgeMargin, 0);
        const availableHeight = Math.max(window.innerHeight - 2 * edgeMargin, 0);

        // Deterministic direction derived from the starting position
        const vxSign = ((startX * 3100 + startY * 1700) % 100) > 50 ? 1 : -1;
        const vySign = ((startX * 1700 + startY * 3100) % 100) > 50 ? 1 : -1;

        return register({
            id,
            el,
            radius,
            pos: {
                x: edgeMargin + startX * availableWidth,
                y: edgeMargin + startY * availableHeight,
                vx: speedIn * vxSign,
                vy: speedIn * vySign,
            },
        });
    }, [register, id, radius, speedIn, startX, startY, edgeMargin]);

  return (
    <span
        ref={ref}
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex justify-center items-center text-center leading-none will-change-transform"
        style={{
            width: size,
            height: size,
            background: colour
                ? `linear-gradient(144deg, ${colour} 25%, ${getComplementaryColor(colour)} 100%)`
                : 'linear-gradient(144deg,rgba(105, 116, 221, 1) 25%, #8c34e9 100%)',
            pointerEvents: 'none',
        }}
    >
        <span
            className="text-light"
            style={{
                fontFamily: 'Open Sans',
                fontWeight: '600',
                fontSize: `${size / 8}px`,
                color: `${toPastelColor(colour || '#FF746C')}`
            }}
        >
            {text}
        </span>
    </span>
  );
}
