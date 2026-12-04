"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./zipper.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Zipper({ params }: DemoProps) {
  const teeth = clamp(Math.round(Number(params.teeth ?? 16)), 8, 24);
  const stiff = clamp(Number(params.stiff ?? 55), 0, 100);
  const [progress, setProgress] = useState(0.46);
  const [dragging, setDragging] = useState(false);
  const [end, setEnd] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0.46);
  const dragRef = useRef({ y: 0, p: 0.46, height: 200 });
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function put(next: number) {
    progressRef.current = next;
    setProgress(next);
    setEnd(next <= 0.001 || next >= 0.999);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { y: event.clientY, p: progressRef.current, height: panelRef.current?.clientHeight || 200 };
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const sensitivity = 0.45 + (stiff / 100) * 0.85;
    const travel = (dragRef.current.y - event.clientY) / (dragRef.current.height * 0.62);
    put(clamp(dragRef.current.p + travel * sensitivity, 0, 1));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      put(clamp(progressRef.current + 0.06, 0, 1));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      put(clamp(progressRef.current - 0.06, 0, 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      put(0);
    } else if (event.key === "End") {
      event.preventDefault();
      put(1);
    }
  }

  const sliderTop = 7 + (1 - progress) * 86;
  const spacing = 100 / (teeth + 1);
  const openGap = 7 + (100 - stiff) * 0.05;

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>ZIPPER</span>
        <span>{`${Math.round(progress * 100)}% CLOSED`}</span>
      </div>
      <div
        ref={panelRef}
        className={styles.panel}
        role="group"
        tabIndex={0}
        aria-label="拉链：向上拖动咬合，向下拖动分开"
        data-dragging={dragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <span className={styles.seam} aria-hidden="true" />
        {Array.from({ length: teeth }, (_, index) => {
          const y = spacing * (index + 1);
          const meshed = y <= sliderTop;
          const separation = meshed ? 0 : openGap;
          const nudge = Math.abs(y - sliderTop) < spacing * 0.6 ? (meshed ? -1.4 : 1.4) : 0;
          return (
            <span key={index} className={styles.row} aria-hidden="true">
              <span className={styles.tape} style={{ transform: `translateX(${meshed ? 0 : -separation}px)`, blockSize: `${spacing}%`, insetBlockStart: `${y - spacing / 2}%` }} />
              <span className={styles.tape} data-right="true" style={{ transform: `translateX(${meshed ? 0 : separation}px)`, blockSize: `${spacing}%`, insetBlockStart: `${y - spacing / 2}%` }} />
              <span
                className={styles.tooth}
                data-side="left"
                style={{ insetBlockStart: `${y}%`, transform: `translate3d(${-3 - separation}px, ${nudge}px, 0) translateX(-50%) rotate(${meshed ? 10 : 22}deg)` }}
              />
              <span
                className={styles.tooth}
                data-side="right"
                style={{ insetBlockStart: `${y}%`, transform: `translate3d(${3 + separation}px, ${nudge}px, 0) translateX(-50%) rotate(${meshed ? -10 : -22}deg)` }}
              />
            </span>
          );
        })}
        <span className={styles.head} data-end={end} style={{ insetBlockStart: `${sliderTop}%` }} aria-hidden="true">
          <span className={styles.headGrip} />
          <span className={styles.headSlot} />
        </span>
      </div>
      <span className={styles.srOnly} aria-live="polite">{`已咬合 ${Math.round(progress * 100)}%`}</span>
    </div>
  );
}
