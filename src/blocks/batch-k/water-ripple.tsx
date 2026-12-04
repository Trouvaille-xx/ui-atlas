"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./water-ripple.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Ripple = { id: number; x: number; y: number; size: number };
type Point = { x: number; y: number };

export default function WaterRipple({ params }: DemoProps) {
  const ring = clamp(Number(params.ring ?? 55), 0, 100);
  const life = clamp(Number(params.life ?? 55), 0, 100);
  const duration = 900 + life * 14;
  const rings = 2 + Math.round(ring / 25);

  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [hold, setHold] = useState<Point | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const seed = useRef(0);
  const timers = useRef<number[]>([]);
  const reducedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function addAt(clientX: number, clientY: number) {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const id = seed.current + 1;
    seed.current = id;
    const size = Math.min(rect.width, rect.height) * (0.3 + (ring / 100) * 0.4);
    setRipples((current) => [...current.slice(-7), { id, x: clientX - rect.left, y: clientY - rect.top, size }]);
    timers.current.push(window.setTimeout(() => {
      setRipples((current) => current.filter((item) => item.id !== id));
    }, reducedRef.current ? 650 : duration + 160));
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    addAt(event.clientX, event.clientY);
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) setHold({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    addAt(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
  }

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="button"
      tabIndex={0}
      aria-label="水面涟漪：点击任意位置，按住不动看中心起伏"
      onPointerDown={handlePointerDown}
      onPointerUp={() => setHold(null)}
      onPointerLeave={() => setHold(null)}
      onPointerCancel={() => setHold(null)}
      onKeyDown={handleKeyDown}
    >
      <span className={styles.calm} aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span key={index} style={{ transform: `scale(${1 - index * 0.22})` }} />
        ))}
      </span>
      <span className={styles.reflect} aria-hidden="true" />
      <div className={styles.hud} aria-hidden="true">
        <span>WATER · RIPPLE</span>
        <span>{`${String(ripples.length).padStart(2, "0")} RINGS`}</span>
      </div>

      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className={styles.ripple}
          aria-hidden="true"
          style={{ left: ripple.x, top: ripple.y, inlineSize: ripple.size, blockSize: ripple.size, "--dur": `${duration}ms` } as CSSProperties}
        >
          <span className={styles.dot} aria-hidden="true" />
          {Array.from({ length: rings }, (_, index) => (
            <span key={index} className={styles.wave} style={{ animationDelay: `${index * (70 + ring * 0.5)}ms` }} />
          ))}
        </span>
      ))}

      {hold ? <span className={styles.hold} aria-hidden="true" style={{ left: hold.x, top: hold.y }} /> : null}

      <span className={styles.srOnly} aria-live="polite">{ripples.length ? `已有 ${ripples.length} 处涟漪` : ""}</span>
    </div>
  );
}
