"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./blind-pull.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function BlindPull({ params }: DemoProps) {
  const blinds = clamp(Math.round(Number(params.blinds ?? 10)), 6, 14);
  const ratio = clamp(Number(params.ratio ?? 55), 0, 100);
  const [open, setOpen] = useState(0.35);
  const [rope, setRope] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef({ y: 0, open: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function handleDown(event: React.PointerEvent<HTMLSpanElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { y: event.clientY, open };
    setDragging(true);
  }

  function handleMove(event: React.PointerEvent<HTMLSpanElement>) {
    if (!dragging) return;
    const delta = event.clientY - start.current.y;
    const sensitivity = 0.3 + (ratio / 100) * 1.5;
    setOpen(clamp(start.current.open + (delta / 200) * sensitivity, 0, 1));
    setRope(clamp(delta / 160, -0.4, 1));
  }

  function handleUp() {
    setDragging(false);
    setRope(0);
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen((v) => clamp(v + 0.08, 0, 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setOpen((v) => clamp(v - 0.08, 0, 1)); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setOpen((v) => (v > 0.5 ? 0 : 1)); }
    else if (event.key === "Home") { event.preventDefault(); setOpen(0); }
    else if (event.key === "End") { event.preventDefault(); setOpen(1); }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>百叶窗</span>
        <span className={styles.state} aria-live="polite">{dragging ? "拉动中" : `${Math.round(open * 100)}% 开启`}</span>
      </div>
      <div
        className={styles.window}
        role="slider"
        tabIndex={0}
        aria-label="百叶窗，拖动拉绳或方向键调整开合"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(open * 100)}
        onKeyDown={handleKey}
      >
        <span className={styles.sky} style={{ opacity: 0.06 + open * 0.9 }} aria-hidden="true" />
        <span className={styles.glare} style={{ opacity: open * 0.75 }} aria-hidden="true" />
        <span className={styles.slats} aria-hidden="true">
          {Array.from({ length: blinds }, (_, index) => {
            const local = clamp(open * blinds - index, 0, 1);
            return (
              <span
                key={index}
                className={styles.slat}
                style={{ transform: `rotateX(${(-78 * local).toFixed(1)}deg)`, opacity: 0.55 + local * 0.45 }}
              />
            );
          })}
        </span>
        <span
          className={styles.rope}
          style={{ transform: `translateY(${rope * 64}px)` }}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          aria-hidden="true"
        >
          <span className={styles.ropeLine} />
          <span className={styles.handle} />
        </span>
      </div>
    </div>
  );
}
