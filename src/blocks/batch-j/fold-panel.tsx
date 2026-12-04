"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./fold-panel.module.css";

const MAX = 180;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function FoldPanel({ params }: DemoProps) {
  const creaseParam = clamp(Number(params.crease ?? 55), 0, 100);
  const spring = clamp(Number(params.spring ?? 55), 0, 100);
  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const stage = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const startRef = useRef({ y: 0, angle: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function put(next: number) {
    angleRef.current = next;
    setAngle(next);
  }

  function settle() {
    setDragging(false);
    put(angleRef.current > MAX / 2 ? 180 : 0);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = { y: event.clientY, angle: angleRef.current };
    setDragging(true);
    event.preventDefault();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const height = stage.current?.getBoundingClientRect().height || 220;
    const next = clamp(startRef.current.angle + ((startRef.current.y - event.clientY) / height) * 240, 0, MAX);
    put(next);
  }

  function handlePointerUp() {
    if (!dragging) return;
    settle();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      put(clamp(angleRef.current + 12, 0, MAX));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      put(clamp(angleRef.current - 12, 0, MAX));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      put(angleRef.current > MAX / 2 ? 0 : 180);
    } else if (event.key === "Home") {
      event.preventDefault();
      put(0);
    } else if (event.key === "End") {
      event.preventDefault();
      put(MAX);
    }
  }

  const duration = Math.round(520 - spring * 2.8);
  const easing = spring > 50 ? "cubic-bezier(0.22, 1.45, 0.3, 1)" : "cubic-bezier(0.22, 0.9, 0.3, 1)";
  const transition = dragging || reduced.current ? "transform 0ms" : `transform ${duration}ms ${easing}`;
  const folded = angle >= MAX / 2;
  const crease = (creaseParam / 100) * 1.1;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>折纸</span>
        <span className={styles.state} aria-live="polite">
          {folded ? "已对折" : dragging ? `${Math.round(angle)}°` : "平铺"}
        </span>
      </div>

      <div
        className={styles.stage}
        ref={stage}
        role="slider"
        tabIndex={0}
        aria-label="折叠面板，拖动或方向键折叠"
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={Math.round(angle)}
        aria-valuetext={folded ? "已对折" : "平铺"}
        data-dragging={dragging}
        style={{ perspective: `${700 + spring * 6}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.sheet} style={{ "--crease": `${crease}rem` } as CSSProperties}>
          <div className={styles.half} style={{ transform: `rotateX(${angle}deg)`, transition, transformOrigin: "50% 100%" }}>
            <div className={`${styles.face} ${styles.front}`}>
              <span className={styles.mono}>SHEET · 01</span>
              <span className={styles.title}>对折一块面板</span>
            </div>
            <div className={`${styles.face} ${styles.back}`}>
              <div className={styles.backInner}>
                <span className={styles.mono}>BACK · 01</span>
                <span className={styles.backTitle}>另一面也有内容</span>
              </div>
            </div>
          </div>

          <div className={styles.half} style={{ transform: `rotateX(${-angle}deg)`, transition, transformOrigin: "50% 0%" }}>
            <div className={`${styles.face} ${styles.front}`}>
              <span className={styles.lines} aria-hidden="true" />
              <span className={styles.lines} aria-hidden="true" />
              <span className={styles.foot}>拖动上下折叠</span>
            </div>
            <div className={`${styles.face} ${styles.back}`}>
              <div className={styles.backInner}>
                <span className={styles.swatch} aria-hidden="true" />
                <span className={styles.backText}>折过去之后，贴纸一样的色块露出来。</span>
              </div>
            </div>
          </div>

          <span className={styles.crease} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
