"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./marble-settle.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Ball = { x: number; y: number; vx: number; vy: number; accent: boolean };

export default function MarbleSettle({ params }: DemoProps) {
  const count = clamp(Math.round(Number(params.count ?? 8)), 4, 12);
  const elastic = clamp(Number(params.elastic ?? 55), 0, 100);
  const [balls, setBalls] = useState<Ball[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [state, setState] = useState<"idle" | "falling" | "settled">("idle");
  const stage = useRef<HTMLDivElement | null>(null);
  const ballsRef = useRef<Ball[]>([]);
  const raf = useRef(0);
  const calm = useRef(0);
  const reduced = useRef(false);

  const radius = clamp(0.3 / Math.sqrt(count), 0.05, 0.14);
  const restitution = 0.3 + (elastic / 100) * 0.55;

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function commit(next: Ball[]) {
    ballsRef.current = next;
    setBalls(next.map((ball) => ({ ...ball })));
  }

  function settleInstant() {
    const next: Ball[] = [];
    for (let index = 0; index < count; index += 1) {
      const row = Math.floor(index / 5);
      const col = index % 5;
      const x = (col - 2) * radius * 2.1;
      const y = 0.92 - row * radius * 2.05 - radius;
      next.push({ x: clamp(x, -0.9, 0.9), y, vx: 0, vy: 0, accent: index === count - 1 });
    }
    commit(next);
    setState("settled");
  }

  function drop() {
    if (state === "falling") return;
    if (reduced.current) {
      settleInstant();
      return;
    }
    const next = Array.from({ length: count }, (_, index) => ({
      x: (Math.random() - 0.5) * 1.1,
      y: -0.75 + Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 0.02,
      vy: Math.random() * 0.01,
      accent: index === count - 1,
    }));
    commit(next);
    setState("falling");
    calm.current = 0;
    cancelAnimationFrame(raf.current);
    const tick = () => {
      const items = ballsRef.current.map((ball) => ({ ...ball }));
      for (const ball of items) {
        ball.vy += 0.0014;
        ball.vx *= 0.99;
        ball.vy *= 0.99;
        ball.x += ball.vx;
        ball.y += ball.vy;
      }
      for (let i = 0; i < items.length; i += 1) {
        for (let j = i + 1; j < items.length; j += 1) {
          const a = items[i];
          const b = items[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 0.0001;
          const min = radius * 2;
          if (distance >= min) continue;
          const nx = dx / distance;
          const ny = dy / distance;
          const push = (min - distance) / 2;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
          const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (relative < 0) {
            const impulse = (-(1 + restitution) * relative) / 2;
            a.vx -= nx * impulse;
            a.vy -= ny * impulse;
            b.vx += nx * impulse;
            b.vy += ny * impulse;
          }
        }
      }
      for (const ball of items) {
        const distance = Math.hypot(ball.x, ball.y);
        if (distance + radius > 1) {
          const nx = ball.x / (distance || 1);
          const ny = ball.y / (distance || 1);
          ball.x = nx * (1 - radius);
          ball.y = ny * (1 - radius);
          const radial = ball.vx * nx + ball.vy * ny;
          if (radial > 0) {
            ball.vx -= nx * radial * (1 + restitution);
            ball.vy -= ny * radial * (1 + restitution);
          }
        }
      }
      const speed = items.reduce((max, ball) => Math.max(max, Math.abs(ball.vx) + Math.abs(ball.vy)), 0);
      calm.current = speed < 0.03 ? calm.current + 1 : 0;
      commit(items);
      if (calm.current < 24) {
        raf.current = requestAnimationFrame(tick);
      } else {
        setState("settled");
        raf.current = 0;
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  const radiusPx = (Math.min(size.w, size.h) / 2 - 6) * radius;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>弹珠</span>
        <span className={styles.state} aria-live="polite">{state === "falling" ? "下落中" : state === "settled" ? "已落定" : "点一下"}</span>
      </div>
      <div
        className={styles.stage}
        ref={stage}
        role="button"
        tabIndex={0}
        aria-label="弹珠落定，点击或回车重新落下"
        onClick={drop}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " " || event.key === "r" || event.key === "R") {
            event.preventDefault();
            drop();
          }
        }}
      >
        <div className={styles.dish} aria-hidden="true">
          {balls.map((ball, index) => (
            <span
              key={index}
              className={styles.ball}
              data-accent={ball.accent}
              style={{
                width: `${radiusPx * 2}px`,
                height: `${radiusPx * 2}px`,
                transform: `translate3d(${ball.x * (Math.min(size.w, size.h) / 2 - 6)}px, ${ball.y * (Math.min(size.w, size.h) / 2 - 6)}px, 0) translate(-50%, -50%)`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
