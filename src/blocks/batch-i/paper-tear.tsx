"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./paper-tear.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const noise = (seed: number, i: number) => {
  const value = Math.sin((i + 1) * 12.9898 + seed) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
};

export default function PaperTear({ params }: DemoProps) {
  const rough = clamp(Number(params.rough ?? 55), 0, 100);
  const tension = clamp(Number(params.tension ?? 55), 0, 100);
  const initial = 22 + tension * 0.42;

  const [progress, setProgress] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const progressRef = useRef(initial);
  const startRef = useRef({ x: 0, p: initial });
  const widthRef = useRef(1);
  const reducedRef = useRef(false);

  useEffect(() => {
    progressRef.current = initial;
    if (!dragging) setProgress(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function put(next: number) {
    progressRef.current = next;
    setProgress(next);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    widthRef.current = event.currentTarget.getBoundingClientRect().width || 1;
    startRef.current = { x: event.clientX, p: progressRef.current };
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const travel = Math.abs(event.clientX - startRef.current.x);
    put(clamp(startRef.current.p + (travel / widthRef.current) * 120, initial, 100));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  }

  function reset() {
    put(initial);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      put(clamp(progressRef.current - 6, initial, 100));
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      put(clamp(progressRef.current + 6, initial, 100));
    } else if (event.key === "Escape" || event.key === "Home") {
      event.preventDefault();
      reset();
    }
  }

  const segments = Math.round(8 + rough * 0.26);
  const points = Array.from({ length: segments + 1 }, (_, index) => ({
    x: 50 + (0.5 + rough * 0.045) * noise(7, index),
    y: (progress * index) / segments,
  }));
  const cut = points.map((point) => `${point.x.toFixed(2)}% ${point.y.toFixed(2)}%`).join(", ");
  const leftClip = `polygon(0% 0%, ${cut}, 0% ${progress}%)`;
  const rightClip = `polygon(100% 0%, ${cut}, 100% ${progress}%)`;
  const baseClip = `inset(${progress}% 0 0 0)`;
  const torn = (progress - initial) / Math.max(1, 100 - initial);
  const sep = torn * 16;
  const scar = `M ${points.map((point) => `${point.x} ${point.y}`).join(" L ")}`;
  const transition = dragging || reducedRef.current ? "none" : "transform 340ms cubic-bezier(0.22, 1.2, 0.36, 1)";

  const content = (
    <div className={styles.surface}>
      <span className={styles.mono}>TORN · CARD</span>
      <h3 className={styles.title}>撕开这张卡片</h3>
      <p className={styles.note}>裂缝两边，各自去向一边。</p>
      <span className={styles.rule} aria-hidden="true" />
      <div className={styles.footRow} aria-hidden="true">
        <span className={styles.dot} />
        <span className={styles.footText}>PAPER · 120g</span>
      </div>
    </div>
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>PAPER · TEAR</span>
        <span>{`${Math.round(progress)}%`}</span>
      </div>
      <div
        className={styles.card}
        role="slider"
        tabIndex={0}
        aria-label="撕纸卡片"
        aria-valuemin={Math.round(initial)}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        data-dragging={dragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={reset}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.layer} style={{ clipPath: baseClip }}>{content}</div>
        <div className={`${styles.layer} ${styles.left}`} style={{ clipPath: leftClip, transform: `translateX(${-sep}%)`, transition }}>
          {content}
        </div>
        <div className={`${styles.layer} ${styles.right}`} style={{ clipPath: rightClip, transform: `translateX(${sep}%)`, transition }}>
          {content}
        </div>
        <svg className={styles.scar} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ opacity: Math.max(0, 0.5 - torn * 1.1) }}>
          <path d={scar} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  );
}
