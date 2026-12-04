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
  const [merged, setMerged] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(REST);
  const vel = useRef({ x: 0, y: 0 });
  const target = useRef(REST);
  const dragging = useRef(false);
  const raf = useRef(0);
  const reduced = useRef(false);
  const mergeAt = 0.13 + (surface / 100) * 0.14;
  const breakAt = mergeAt + 0.15 + (viscosity / 100) * 0.16;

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
      const distance = Math.hypot(next.x - LEFT.x, next.y - LEFT.y);
      setMerged(distance < mergeAt);
      const active = Math.abs(vel.current.x) + Math.abs(vel.current.y) > 0.0005 || dragging.current;
      if (active) raf.current = requestAnimationFrame(tick);
      else raf.current = 0;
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
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); target.current = REST; }
    else if (event.key === "Escape") { event.preventDefault(); target.current = REST; }
    else return;
    loop();
  }

  const leftPx = { x: LEFT.x * size.w, y: LEFT.y * size.h };
  const rightPx = { x: pos.x * size.w, y: pos.y * size.h };
  const distance = Math.hypot(rightPx.x - leftPx.x, rightPx.y - leftPx.y);
  const radius = Math.min(size.w, size.h) * 0.11;
  const angle = (Math.atan2(rightPx.y - leftPx.y, rightPx.x - leftPx.x) * 180) / Math.PI;
  const neckWidth = Math.max(0, distance - radius * 2);
  const neckHeight = clamp((1 - distance / (breakAt * Math.max(size.w, 1))) * 30, 2, 30) * (0.5 + surface / 100);
  const mid = { x: (leftPx.x + rightPx.x) / 2, y: (leftPx.y + rightPx.y) / 2 };

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>液滴</span>
        <span className={styles.state} aria-live="polite">{merged ? "已融合" : distance < breakAt * size.w ? "拉丝中" : "分开"}</span>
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
        {merged ? (
          <span
            className={styles.blob}
            style={{ width: radius * 2.5, height: radius * 2.5, transform: `translate3d(${mid.x}px, ${mid.y}px, 0) translate(-50%, -50%) scale(1.12)` }}
            aria-hidden="true"
          />
        ) : (
          <>
            <span className={styles.blob} style={{ width: radius * 2, height: radius * 2, transform: `translate3d(${leftPx.x}px, ${leftPx.y}px, 0) translate(-50%, -50%)` }} aria-hidden="true" />
            <span className={styles.blob} style={{ width: radius * 2, height: radius * 2, transform: `translate3d(${rightPx.x}px, ${rightPx.y}px, 0) translate(-50%, -50%)` }} aria-hidden="true" />
            {distance < breakAt * size.w ? (
              <span
                className={styles.neck}
                style={{
                  inlineSize: neckWidth,
                  blockSize: neckHeight,
                  transform: `translate3d(${leftPx.x + radius}px, ${leftPx.y}px, 0) rotate(${angle}deg)`,
                }}
                aria-hidden="true"
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
