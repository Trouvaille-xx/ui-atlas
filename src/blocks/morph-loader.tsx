"use client";

import { useEffect, useRef } from "react";
import type { DemoProps } from "./types";
import styles from "./morph-loader.module.css";

const TAU = Math.PI * 2;
const POINTS = 72;
const BASE = 42;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

interface Shape {
  scale: number;
  radius: (angle: number) => number;
}

const SHAPES: Shape[] = [
  { scale: 0.93, radius: () => 1 },
  {
    scale: 0.72,
    radius: (angle) => 1 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))),
  },
  {
    scale: 1,
    radius: (angle) => {
      const segment = TAU / 3;
      const shifted = ((angle % segment) + segment) % segment;
      return Math.cos(Math.PI / 3) / Math.cos(shifted - Math.PI / 3);
    },
  },
  { scale: 0.96, radius: (angle) => 0.66 + 0.34 * Math.cos(5 * angle) },
];

const ANGLES = Array.from({ length: POINTS }, (_, i) => (i / POINTS) * TAU - Math.PI / 2);
const OUTLINES = SHAPES.map((shape) => ANGLES.map((angle) => shape.radius(angle) * shape.scale));

function outline(from: number, to: number, t: number) {
  const a = OUTLINES[from];
  const b = OUTLINES[to];
  let d = "";
  for (let i = 0; i < POINTS; i += 1) {
    const radius = (a[i] + (b[i] - a[i]) * t) * BASE;
    const x = Math.cos(ANGLES[i]) * radius;
    const y = Math.sin(ANGLES[i]) * radius;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d}Z`;
}

const INITIAL_PATH = outline(0, 1, 0);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function MorphLoader({ params }: DemoProps) {
  const speed = clamp(Number(params.speed ?? 55), 0, 100);
  const shapeCount = clamp(Math.round(Number(params.shapes ?? 3)), 2, 4);
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const count = Math.min(shapeCount, SHAPES.length);
    const morphMs = 1050 - speed * 6.5;
    const holdMs = morphMs * 0.32;

    let from = 0;
    let to = count > 1 ? 1 : 0;
    let start = performance.now();
    let raf = 0;

    const paint = (t: number) => {
      pathRef.current?.setAttribute("d", outline(from, to, t));
    };

    const frame = (now: number) => {
      if (now - start >= morphMs + holdMs) {
        from = to;
        to = (to + 1) % count;
        start = now;
      }
      paint(easeInOut(clamp((now - start) / morphMs, 0, 1)));
      raf = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      cancelAnimationFrame(raf);
      start = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onChange = (event: MediaQueryListEvent) => {
      cancelAnimationFrame(raf);
      if (event.matches) paint(0.5);
      else startLoop();
    };

    if (mq.matches) paint(0.5);
    else startLoop();

    mq.addEventListener("change", onChange);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onChange);
    };
  }, [speed, shapeCount]);

  return (
    <div className={styles.loader} role="status" aria-live="polite">
      <svg className={styles.svg} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle className={styles.ring} cx="50" cy="50" r="46" />
        <circle className={styles.dash} cx="50" cy="50" r="38" />
        <g transform="translate(50 50)">
          <path ref={pathRef} className={styles.shape} d={INITIAL_PATH} />
        </g>
      </svg>
      <span className={styles.srOnly}>加载中</span>
    </div>
  );
}
