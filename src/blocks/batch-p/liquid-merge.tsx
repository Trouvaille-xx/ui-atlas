"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./liquid-merge.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const LEFT = { x: 0.3, y: 0.5 };
const REST = { x: 0.7, y: 0.5 };

export default function LiquidMerge({ params }: DemoProps) {
  const surface = clamp(Number(params.surface ?? 55), 0, 100);
  const viscosity = clamp(Number(params.viscosity ?? 55), 0, 100);
  const [pos, setPos] = useState(REST);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(REST);
  const vel = useRef({ x: 0, y: 0 });
  const target = useRef(REST);
  const dragging = useRef(false);
  const raf = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setSize({ w: node.offsetWidth, h: node.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function loop() {
    cancelAnimationFrame(raf.current);
    const tick = () => {
      const current = posRef.current;
      vel.current.x += (target.current.x - current.x) * 0.16;
      vel.current.y += (target.current.y - current.y) * 0.16;
      const damp = 0.8 + (viscosity / 100) * 0.15;
      vel.current.x *= damp;
      vel.current.y *= damp;
      const next = { x: current.x + vel.current.x, y: current.y + vel.current.y };
      posRef.current = next;
      setPos(next);
      raf.current = Math.abs(vel.current.x) + Math.abs(vel.current.y) > 0.0005 || dragging.current ? requestAnimationFrame(tick) : 0;
    };
    raf.current = requestAnimationFrame(tick);
  }

  function local(clientX: number, clientY: number) {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return REST;
    return { x: clamp((clientX - rect.left) / rect.width, 0.05, 0.95), y: clamp((clientY - rect.top) / rect.height, 0.08, 0.92) };
  }

  function handleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    target.current = local(event.clientX, event.clientY);
    loop();
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    target.current = local(event.clientX, event.clientY);
    loop();
  }

  function handleUp() {
    dragging.current = false;
    loop();
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 0.06;
    if (event.key === "ArrowLeft") { event.preventDefault(); target.current = { ...target.current, x: clamp(target.current.x - step, 0.05, 0.95) }; }
    else if (event.key === "ArrowRight") { event.preventDefault(); target.current = { ...target.current, x: clamp(target.current.x + step, 0.05, 0.95) }; }
    else if (event.key === "ArrowUp") { event.preventDefault(); target.current = { ...target.current, y: clamp(target.current.y - step, 0.08, 0.92) }; }
    else if (event.key === "ArrowDown") { event.preventDefault(); target.current = { ...target.current, y: clamp(target.current.y + step, 0.08, 0.92) }; }
    else if (event.key === "Enter" || event.key === " " || event.key === "Escape") { event.preventDefault(); target.current = REST; }
    else return;
    loop();
  }

  const ax = LEFT.x * size.w;
  const ay = LEFT.y * size.h;
  const bx = pos.x * size.w;
  const by = pos.y * size.h;
  const dx = bx - ax;
  const dy = by - ay;
  const distance = Math.hypot(dx, dy) || 1;
  const radius = Math.min(size.w, size.h) * 0.105;
  const nx = -dy / distance;
  const ny = dx / distance;
  const gap = distance - radius * 2;
  const maxGap = radius * (1.2 + (surface / 100) * 1.6);
  const join = clamp(1 - gap / maxGap, 0, 1);
  const merged = distance <= radius * 2.05;
  const inset = radius * (0.12 + 0.78 * (1 - join));
  const p1 = { x: ax + nx * radius, y: ay + ny * radius };
  const p2 = { x: bx + nx * radius, y: by + ny * radius };
  const p3 = { x: ax - nx * radius, y: ay - ny * radius };
  const p4 = { x: bx - nx * radius, y: by - ny * radius };
  const cTop = { x: (ax + bx) / 2 + nx * (radius - inset), y: (ay + by) / 2 + ny * (radius - inset) };
  const cBottom = { x: (ax + bx) / 2 - nx * (radius - inset), y: (ay + by) / 2 - ny * (radius - inset) };
  const blob = `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} Q ${cBottom.x.toFixed(2)} ${cBottom.y.toFixed(2)} ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Q ${cTop.x.toFixed(2)} ${cTop.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z`;
  const joined = join > 0.02;
  const midX = (ax + bx) / 2;
  const midY = (ay + by) / 2;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>液滴</span>
        <span className={styles.state} aria-live="polite">{merged ? "已融合" : join > 0 ? "拉丝中" : "分开"}</span>
      </div>
      <div
        className={styles.stage}
        ref={stage}
        role="slider"
        tabIndex={0}
        aria-label="液滴融合，拖动液滴或方向键移动"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos.x * 100)}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onKeyDown={handleKey}
      >
        {size.w > 0 ? (
          <svg className={styles.fluid} viewBox={`0 0 ${size.w} ${size.h}`} preserveAspectRatio="none" aria-hidden="true">
            {joined ? (
              <>
                <path d={blob} className={styles.drop} />
                <ellipse cx={midX - radius * 0.32} cy={midY - radius * 0.42} rx={radius * 0.34} ry={radius * 0.22} className={styles.glow} />
              </>
            ) : (
              <>
                <circle cx={ax} cy={ay} r={radius} className={styles.drop} />
                <circle cx={bx} cy={by} r={radius} className={styles.drop} />
                <ellipse cx={ax - radius * 0.32} cy={ay - radius * 0.38} rx={radius * 0.3} ry={radius * 0.2} className={styles.glow} />
                <ellipse cx={bx - radius * 0.32} cy={by - radius * 0.38} rx={radius * 0.3} ry={radius * 0.2} className={styles.glow} />
              </>
            )}
          </svg>
        ) : null}
      </div>
    </div>
  );
}
