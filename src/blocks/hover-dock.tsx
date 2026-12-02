"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "./types";
import styles from "./hover-dock.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const svgProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

const TOOLS = [
  { label: "选择", glyph: <path d="M5 3.5 18.8 11.6l-6 1.5-2.7 6.2L5 3.5Z" /> },
  {
    label: "图层",
    glyph: (
      <>
        <path d="M12 3.5 20 8l-8 4.5L4 8l8-4.5Z" />
        <path d="m4 12 8 4.5 8-4.5" />
        <path d="m4 16 8 4.5 8-4.5" />
      </>
    ),
  },
  {
    label: "钢笔",
    glyph: (
      <>
        <path d="M4.5 19.5 6 15.4 15.9 5.5a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L9.1 18l-4.6 1.5Z" />
        <path d="m14.4 7 2.7 2.7" />
      </>
    ),
  },
  {
    label: "网格",
    glyph: (
      <>
        <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
      </>
    ),
  },
  { label: "波形", glyph: <path d="M3 12h2.6l2-5.5 3.1 11 2.5-8.4 1.9 2.9H21" /> },
  { label: "星标", glyph: <path d="m12 3.8 2 5.2 5.2 2-5.2 2-2 5.2-2-5.2-5.2-2 5.2-2 2-5.2Z" /> },
];

export default function HoverDock({ params }: DemoProps) {
  const reach = clamp(Number(params.reach ?? 55), 0, 100);
  const growth = clamp(Number(params.growth ?? 60), 0, 100);

  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [scales, setScales] = useState<number[]>(() => TOOLS.map(() => 1));
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [selected, setSelected] = useState(0);

  const reachPx = 38 + reach * 1.3;
  const grow = (growth / 100) * 0.9;

  function magnify(clientX: number) {
    let nearest = 0;
    let nearestDistance = Infinity;
    const next = TOOLS.map((_, index) => {
      const slot = slotRefs.current[index];
      if (!slot) return 1;
      const rect = slot.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(clientX - center);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = index;
      }
      const t = 1 - Math.min(1, distance / reachPx);
      return 1 + grow * Math.pow(Math.max(0, t), 1.5);
    });
    setScales(next);
    setHovered(nearestDistance < reachPx * 0.9 ? nearest : null);
  }

  function reset() {
    setScales(TOOLS.map(() => 1));
    setHovered(null);
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    magnify(event.clientX);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const from = focused ?? selected;
    const next = (from + (event.key === "ArrowRight" ? 1 : -1) + TOOLS.length) % TOOLS.length;
    slotRefs.current[next]?.focus();
  }

  const caption = TOOLS[hovered ?? focused ?? selected].label;

  return (
    <div className={styles.dockWrap}>
      <div className={styles.caption} aria-hidden="true">
        {caption}
      </div>
      <div
        className={styles.dock}
        role="group"
        aria-label="图标坞"
        onPointerMove={handleMove}
        onPointerLeave={reset}
        onKeyDown={handleKeyDown}
      >
        {TOOLS.map((tool, index) => {
          const scale = Math.max(scales[index], focused === index ? 1.18 : 1);
          const lift = (scale - 1) * 22;
          return (
            <button
              key={tool.label}
              ref={(node) => {
                slotRefs.current[index] = node;
              }}
              type="button"
              className={styles.slot}
              data-selected={index === selected}
              data-hot={hovered === index}
              aria-label={tool.label}
              aria-pressed={index === selected}
              style={{ transform: `translate3d(0, ${-lift}px, 0) scale(${scale})` }}
              onFocus={(event) => {
                const node = event.currentTarget;
                requestAnimationFrame(() => {
                  if (node.matches(":focus-visible")) setFocused(index);
                });
              }}
              onBlur={() => {
                setFocused(null);
                reset();
              }}
              onClick={() => setSelected(index)}
            >
              <span className={styles.glyph}>
                <svg {...svgProps}>{tool.glyph}</svg>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
