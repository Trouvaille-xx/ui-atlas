"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./gear-train.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const GEARS = [
  { teeth: 16, size: 5.8, left: 30, top: 62, ratio: 1, sign: 1 },
  { teeth: 12, size: 4.4, left: 53, top: 44, ratio: 16 / 12, sign: -1 },
  { teeth: 20, size: 6.8, left: 76, top: 68, ratio: 16 / 20, sign: 1 },
];

function gearPoints(teeth: number) {
  const points: string[] = [];
  const step = 360 / teeth;
  const outer = 38;
  const inner = 29;
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    for (const [offset, radius] of [[0, outer], [0.28, outer], [0.5, inner], [0.8, inner]] as const) {
      const angle = ((tooth + offset) * step * Math.PI) / 180;
      points.push(`${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`);
    }
  }
  return points.join(" ");
}

export default function GearTrain({ params }: DemoProps) {
  const ratio = clamp(Number(params.ratio ?? 55), 0, 100);
  const friction = clamp(Number(params.friction ?? 55), 0, 100);
  const [master, setMaster] = useState(0);
  const masterRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef(0);
  const dragRef = useRef<{ index: number; pointer: number; gear: number } | null>(null);
  const reducedRef = useRef(false);
  const k = 0.65 + (ratio / 100) * 0.7;
  const factors = GEARS.map((gear, index) => (index === 0 ? 1 : gear.sign * gear.ratio * k));

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  function put(next: number) {
    masterRef.current = next;
    setMaster(next);
  }

  function spin() {
    if (reducedRef.current || Math.abs(velRef.current) < 0.08) return;
    const tick = () => {
      velRef.current *= 0.972 - (friction / 100) * 0.24;
      put(masterRef.current + velRef.current);
      rafRef.current = Math.abs(velRef.current) > 0.08 ? requestAnimationFrame(tick) : 0;
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function centerOf(element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function pointerAngle(element: HTMLElement, clientX: number, clientY: number) {
    const center = centerOf(element);
    return (Math.atan2(clientY - center.y, clientX - center.x) * 180) / Math.PI;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>, index: number) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      index,
      pointer: pointerAngle(event.currentTarget, event.clientX, event.clientY),
      gear: masterRef.current * factors[index],
    };
    velRef.current = 0;
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const pointer = pointerAngle(event.currentTarget, event.clientX, event.clientY);
    const delta = ((pointer - drag.pointer + 540) % 360) - 180;
    const gearAngle = drag.gear + delta;
    put(gearAngle / factors[drag.index]);
    velRef.current = clamp(delta, -8, 8);
    drag.pointer = pointer;
    drag.gear = gearAngle;
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (!dragRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
    spin();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    put(masterRef.current + (direction * 7) / factors[index]);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>GEAR · TRAIN</span>
        <span>{`${Math.round(master)}°`}</span>
      </div>
      <div className={styles.stage}>
        {GEARS.map((gear, index) => (
          <button
            key={gear.teeth}
            type="button"
            className={styles.gear}
            aria-label={`齿轮 ${index + 1}，拖动或方向键转动`}
            style={{ left: `${gear.left}%`, top: `${gear.top}%`, inlineSize: `${gear.size}rem`, blockSize: `${gear.size}rem` }}
            onPointerDown={(event) => handlePointerDown(event, index)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <svg
              className={styles.svg}
              viewBox="0 0 100 100"
              aria-hidden="true"
              style={{ transform: `rotate(${master * factors[index]}deg)` }}
            >
              <polygon points={gearPoints(gear.teeth)} className={styles.body} />
              <circle cx="50" cy="50" r="22" className={styles.plate} />
              <circle cx="50" cy="50" r="5" className={styles.hub} />
            </svg>
          </button>
        ))}
      </div>
      <span className={styles.srOnly} aria-live="polite">{`齿轮转动 ${Math.round(master)} 度`}</span>
    </div>
  );
}
