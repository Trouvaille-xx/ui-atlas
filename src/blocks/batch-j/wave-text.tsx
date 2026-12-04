"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./wave-text.module.css";

const TEXT = "把细节做进手感里";
const CHARS = [...TEXT];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function WaveText({ params }: DemoProps) {
  const ampParam = clamp(Number(params.amp ?? 55), 0, 100);
  const speedParam = clamp(Number(params.speed ?? 55), 0, 100);
  const [offsets, setOffsets] = useState(() => CHARS.map(() => 0));
  const [tilts, setTilts] = useState(() => CHARS.map(() => 0));
  const wrap = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const centers = useRef<number[]>([]);
  const pointerX = useRef(0);
  const pointerInside = useRef(false);
  const energy = useRef(0);
  const phase = useRef(0);
  const sweep = useRef({ active: false, start: 0 });
  const raf = useRef(0);
  const last = useRef(0);
  const reduced = useRef(false);
  const ampRef = useRef(0);
  const speedRef = useRef(0);

  ampRef.current = 4 + ampParam * 0.16;
  speedRef.current = speedParam;

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function measure() {
    centers.current = charRefs.current.map((node) => (node ? node.offsetLeft + node.offsetWidth / 2 : 0));
  }

  function startLoop() {
    if (raf.current || reduced.current) return;
    last.current = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(48, now - last.current);
      last.current = now;
      phase.current += delta * (0.002 + speedRef.current * 0.00012);
      if (sweep.current.active) {
        const width = wrap.current?.getBoundingClientRect().width ?? 1;
        const progress = Math.min(1, (now - sweep.current.start) / (900 - speedRef.current * 5));
        pointerX.current = -24 + (width + 48) * progress;
        energy.current = 1;
        if (progress >= 1) sweep.current.active = false;
      } else if (pointerInside.current) {
        energy.current = 1;
      } else {
        energy.current = Math.max(0, energy.current - delta / 1100);
      }

      if (centers.current.length !== CHARS.length || !centers.current.some(Boolean)) measure();
      const amp = ampRef.current;
      const next = CHARS.map((_, index) => {
        const x = centers.current[index] ?? 0;
        const distance = x - pointerX.current;
        const envelope = Math.exp(-(distance * distance) / (2 * 78 * 78));
        return amp * energy.current * envelope * Math.sin(distance * 0.055 + phase.current);
      });
      setOffsets(next);
      setTilts(next.map((value) => (value / Math.max(1, amp)) * 5));

      if (energy.current > 0.01 || sweep.current.active || pointerInside.current) {
        raf.current = requestAnimationFrame(tick);
      } else {
        raf.current = 0;
        setOffsets(CHARS.map(() => 0));
        setTilts(CHARS.map(() => 0));
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = wrap.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.current = event.clientX - rect.left;
    pointerInside.current = true;
    energy.current = 1;
    startLoop();
  }

  function handleLeave() {
    pointerInside.current = false;
    startLoop();
  }

  function triggerSweep() {
    sweep.current = { active: true, start: performance.now() };
    energy.current = 1;
    startLoop();
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>文字</span>
        <span className={styles.state}>从左扫到右</span>
      </div>

      <div
        ref={wrap}
        className={styles.field}
        role="group"
        tabIndex={0}
        aria-label={`${TEXT}，划过文字看波浪`}
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={handleLeave}
        onFocus={triggerSweep}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            triggerSweep();
          }
        }}
      >
        <span className={styles.text} aria-hidden="true">
          {CHARS.map((char, index) => (
            <span
              key={index}
              ref={(node) => {
                charRefs.current[index] = node;
              }}
              className={styles.char}
              style={{
                transform: `translate3d(0, ${(offsets[index] ?? 0).toFixed(2)}px, 0) rotate(${(tilts[index] ?? 0).toFixed(2)}deg)`,
              }}
            >
              {char}
            </span>
          ))}
        </span>
        <span className="visually-hidden">{TEXT}</span>
      </div>
    </div>
  );
}
