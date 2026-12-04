"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./magnetic-particles.module.css";

const COUNT = 72;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Point = { x: number; y: number };
type Particle = { x: number; y: number; vx: number; vy: number };

export default function MagneticParticles({ params }: DemoProps) {
  const pullParam = clamp(Number(params.pull ?? 55), 0, 100);
  const orbitParam = clamp(Number(params.orbit ?? 55), 0, 100);
  const [pointer, setPointer] = useState<Point | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const dots = useRef<Array<HTMLSpanElement | null>>([]);
  const particles = useRef<Particle[]>([]);
  const pointerRef = useRef<Point | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const raf = useRef(0);
  const time = useRef(0);
  const reduced = useRef(false);
  const bases = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, index) => ({
        x: (((index * 43) % 101) / 100) * 0.92 + 0.04,
        y: (((index * 71) % 97) / 100) * 0.92 + 0.04,
      })),
    [],
  );
  const radius = 70 + pullParam * 1.6;
  const orbitPx = (orbitParam / 100) * 26;

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      sizeRef.current = { w: rect.width, h: rect.height };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function loop() {
    cancelAnimationFrame(raf.current);
    const { w, h } = sizeRef.current;
    if (!w || !h) return;
    if (particles.current.length === 0) {
      particles.current = bases.map((base) => ({ x: base.x * w, y: base.y * h, vx: 0, vy: 0 }));
    }
    const tick = () => {
      time.current += 1;
      const source = particles.current;
      const target = pointerRef.current;
      let drift = 0;
      let speed = 0;
      for (let index = 0; index < COUNT; index += 1) {
        const particle = source[index];
        const base = bases[index];
        let tx = base.x * w;
        let ty = base.y * h;
        let influence = 0;
        if (target) {
          const dx = target.x - base.x * w;
          const dy = target.y - base.y * h;
          const distance = Math.hypot(dx, dy) || 1;
          influence = Math.max(0, 1 - distance / radius);
          if (influence > 0) {
            const angle = time.current * 0.006 + index * 0.9;
            tx = base.x * w + dx * influence * 0.86 + Math.cos(angle) * orbitPx * influence;
            ty = base.y * h + dy * influence * 0.86 + Math.sin(angle) * orbitPx * influence;
          }
        }
        const stiffness = target ? 0.05 : 0.028;
        particle.vx = (particle.vx + (tx - particle.x) * stiffness) * 0.86;
        particle.vy = (particle.vy + (ty - particle.y) * stiffness) * 0.86;
        particle.x += particle.vx;
        particle.y += particle.vy;
        drift = Math.max(drift, Math.abs(particle.x - tx) + Math.abs(particle.y - ty));
        speed = Math.max(speed, Math.abs(particle.vx) + Math.abs(particle.vy));
        const node = dots.current[index];
        if (node) {
          node.style.transform = `translate3d(${(particle.x - base.x * w).toFixed(2)}px, ${(particle.y - base.y * h).toFixed(2)}px, 0) scale(${(1 + influence * 0.7).toFixed(2)})`;
          node.style.opacity = (0.4 + influence * 0.6).toFixed(2);
        }
      }
      if (!target && drift < 0.6 && speed < 0.03) {
        dots.current.forEach((node, index) => {
          if (node) {
            node.style.transform = "translate3d(0, 0, 0) scale(1)";
            node.style.opacity = "0.4";
          }
          const particle = source[index];
          if (!particle) return;
          particle.x = bases[index].x * w;
          particle.y = bases[index].y * h;
          particle.vx = 0;
          particle.vy = 0;
        });
        raf.current = 0;
      } else {
        raf.current = requestAnimationFrame(tick);
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function setPointerAt(point: Point | null) {
    pointerRef.current = point;
    setPointer(point);
    loop();
  }

  function clear() {
    setPointerAt(null);
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return;
    setPointerAt({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const { w, h } = sizeRef.current;
    const current = pointerRef.current ?? { x: w / 2, y: h / 2 };
    const step = 16;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setPointerAt({ x: w / 2, y: h / 2 });
      return;
    }
    if (event.key === "Escape") {
      clear();
      return;
    }
    let next = current;
    if (event.key === "ArrowLeft") next = { x: clamp(current.x - step, 0, w), y: current.y };
    else if (event.key === "ArrowRight") next = { x: clamp(current.x + step, 0, w), y: current.y };
    else if (event.key === "ArrowUp") next = { x: current.x, y: clamp(current.y - step, 0, h) };
    else if (event.key === "ArrowDown") next = { x: current.x, y: clamp(current.y + step, 0, h) };
    else return;
    event.preventDefault();
    setPointerAt(next);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>粒子</span>
        <span className={styles.state} aria-live="polite">{pointer ? "聚拢中" : "散开"}</span>
      </div>
      <div
        className={styles.stage}
        ref={stage}
        role="group"
        tabIndex={0}
        aria-label="粒子场，移动光标或方向键吸引粒子"
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerUp={clear}
        onPointerCancel={clear}
        onPointerLeave={clear}
        onFocus={() => setPointerAt({ x: sizeRef.current.w / 2, y: sizeRef.current.h / 2 })}
        onBlur={clear}
        onKeyDown={handleKey}
      >
        {bases.map((base, index) => (
          <span
            key={index}
            ref={(node) => { dots.current[index] = node; }}
            className={styles.dot}
            style={{ insetInlineStart: `${base.x * 100}%`, insetBlockStart: `${base.y * 100}%` }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}
