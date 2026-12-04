"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./spring-panel.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Offset = { x: number; y: number; r: number };

export default function SpringPanel({ params }: DemoProps) {
  const stiffness = clamp(Number(params.stiffness ?? 55), 0, 100);
  const damping = clamp(Number(params.damping ?? 55), 0, 100);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0, r: 0 });
  const panel = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<Offset>({ x: 0, y: 0, r: 0 });
  const velocity = useRef<Offset>({ x: 0, y: 0, r: 0 });
  const dragging = useRef(false);
  const start = useRef({ x: 0, y: 0, edge: 1 });
  const last = useRef<Offset>({ x: 0, y: 0, r: 0 });
  const raf = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const k = 0.018 + stiffness * 0.0014;
  const c = 0.024 + damping * 0.0013;

  function put(next: Offset) {
    offsetRef.current = next;
    setOffset(next);
  }

  function run() {
    cancelAnimationFrame(raf.current);
    if (reduced.current) {
      put({ x: 0, y: 0, r: 0 });
      velocity.current = { x: 0, y: 0, r: 0 };
      return;
    }
    const tick = () => {
      velocity.current.x += -k * offsetRef.current.x - c * velocity.current.x;
      velocity.current.y += -k * offsetRef.current.y - c * velocity.current.y;
      velocity.current.r += -k * offsetRef.current.r - c * velocity.current.r;
      put({
        x: offsetRef.current.x + velocity.current.x,
        y: offsetRef.current.y + velocity.current.y,
        r: offsetRef.current.r + velocity.current.r,
      });
      const moving = Math.abs(offsetRef.current.x) + Math.abs(offsetRef.current.y) + Math.abs(offsetRef.current.r) > 0.25
        || Math.abs(velocity.current.x) + Math.abs(velocity.current.y) + Math.abs(velocity.current.r) > 0.25;
      if (moving) raf.current = requestAnimationFrame(tick);
      else {
        put({ x: 0, y: 0, r: 0 });
        velocity.current = { x: 0, y: 0, r: 0 };
        raf.current = 0;
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function handleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = panel.current?.getBoundingClientRect();
    const localX = rect ? event.clientX - rect.left : 0;
    const edge = rect && (localX < rect.width * 0.24 || localX > rect.width * 0.76) ? 1.6 : 0.55;
    start.current = { x: event.clientX, y: event.clientY, edge };
    last.current = offsetRef.current;
    dragging.current = true;
    cancelAnimationFrame(raf.current);
    velocity.current = { x: 0, y: 0, r: 0 };
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    const next = {
      x: clamp(last.current.x + dx, -90, 90),
      y: clamp(last.current.y + dy, -70, 70),
      r: clamp((last.current.r + dx * 0.055) * start.current.edge, -12, 12),
    };
    velocity.current = { x: (next.x - offsetRef.current.x) * 0.3, y: (next.y - offsetRef.current.y) * 0.3, r: (next.r - offsetRef.current.r) * 0.3 };
    put(next);
  }

  function handleUp() {
    if (!dragging.current) return;
    dragging.current = false;
    run();
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 10;
    const edge = start.current.edge;
    if (event.key === "ArrowLeft") { event.preventDefault(); put({ ...offsetRef.current, x: offsetRef.current.x - step, r: -1.2 * edge }); }
    else if (event.key === "ArrowRight") { event.preventDefault(); put({ ...offsetRef.current, x: offsetRef.current.x + step, r: 1.2 * edge }); }
    else if (event.key === "ArrowUp") { event.preventDefault(); put({ ...offsetRef.current, y: offsetRef.current.y - step }); }
    else if (event.key === "ArrowDown") { event.preventDefault(); put({ ...offsetRef.current, y: offsetRef.current.y + step }); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); put({ x: 0, y: 0, r: 0 }); velocity.current = { x: 0, y: 0, r: 0 }; }
    else return;
  }

  const stretch = 1 + Math.min(0.06, Math.abs(offset.x) * 0.0007);
  const squash = 1 - Math.min(0.05, Math.abs(offset.y) * 0.0006);

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>弹性面板</span>
        <span className={styles.state} aria-live="polite">{dragging.current ? "拉扯中" : Math.abs(offset.x) + Math.abs(offset.y) + Math.abs(offset.r) > 0.4 ? "回弹中" : "静止"}</span>
      </div>
      <div
        className={styles.stage}
        role="slider"
        tabIndex={0}
        aria-label="弹性面板，拖动或方向键拉扯，松手回弹"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamp(offset.x, -100, 100))}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onKeyDown={handleKey}
      >
        <div
          ref={panel}
          className={styles.panel}
          style={{
            transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0) rotate(${offset.r.toFixed(2)}deg) skewX(${(offset.r * 0.5).toFixed(2)}deg) scale(${stretch.toFixed(3)}, ${squash.toFixed(3)})`,
          }}
        >
          <span className={styles.bar} aria-hidden="true" />
          <span className={styles.mono}>PANEL · SPRING</span>
          <span className={styles.title}>一块会回弹的面板</span>
          <span className={styles.lines} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className={styles.foot}>拖住边角，松手看看</span>
          <span className={styles.grip} data-side="left" aria-hidden="true" />
          <span className={styles.grip} data-side="right" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
