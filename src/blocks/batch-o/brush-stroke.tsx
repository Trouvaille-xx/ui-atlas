"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./brush-stroke.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Segment = { id: number; x: number; y: number; w: number; h: number; rot: number; o: number };

export default function BrushStroke({ params }: DemoProps) {
  const ink = clamp(Number(params.ink ?? 60), 0, 100);
  const speedParam = clamp(Number(params.speed ?? 55), 0, 100);
  const [segments, setSegments] = useState<Segment[]>([]);
  const stage = useRef<HTMLDivElement | null>(null);
  const last = useRef({ x: 0, y: 0, t: 0, active: false });
  const seq = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function local(clientX: number, clientY: number) {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function handleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = local(event.clientX, event.clientY);
    last.current = { x: point.x, y: point.y, t: performance.now(), active: true };
    setSegments((prev) => [
      ...prev.slice(-450),
      { id: ++seq.current, x: point.x, y: point.y, w: 0.6, h: 2 + (ink / 100) * 5, rot: 0, o: 0.15 },
    ]);
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!last.current.active) return;
    const point = local(event.clientX, event.clientY);
    const dx = point.x - last.current.x;
    const dy = point.y - last.current.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1.6) return;
    const now = performance.now();
    const dt = Math.max(8, now - last.current.t);
    const velocity = distance / dt;
    const sensitivity = 0.6 + speedParam * 0.014;
    const fast = clamp(velocity * sensitivity, 0, 1);
    const thickness = Math.max(1, (1.6 + (ink / 100) * 7) * (1 - fast * 0.8));
    const opacity = 0.16 + (1 - fast) * 0.78;
    setSegments((prev) => [
      ...prev.slice(-450),
      {
        id: ++seq.current,
        x: last.current.x,
        y: last.current.y,
        w: distance,
        h: thickness,
        rot: (Math.atan2(dy, dx) * 180) / Math.PI,
        o: opacity,
      },
    ]);
    last.current = { x: point.x, y: point.y, t: now, active: true };
  }

  function handleUp() {
    last.current.active = false;
  }

  function clear() {
    setSegments([]);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>毛笔</span>
        <button type="button" className={styles.clear} onClick={clear}>清空</button>
      </div>
      <div
        ref={stage}
        className={styles.stage}
        role="img"
        tabIndex={0}
        aria-label="毛笔书写区，按住拖动书写，Delete 或清空按钮清除"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onKeyDown={(event) => {
          if (event.key === "Delete" || event.key === "Backspace") {
            event.preventDefault();
            clear();
          }
        }}
      >
        {segments.length === 0 ? <span className={styles.hint}>按住拖动，慢一点更浓</span> : null}
        {segments.map((segment) => (
          <span
            key={segment.id}
            className={styles.stroke}
            style={{
              insetInlineStart: `${segment.x}px`,
              insetBlockStart: `${segment.y - segment.h / 2}px`,
              inlineSize: `${segment.w}px`,
              blockSize: `${segment.h}px`,
              opacity: segment.o,
              transform: `rotate(${segment.rot.toFixed(2)}deg)`,
            }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}
