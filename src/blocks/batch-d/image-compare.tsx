"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./image-compare.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const MIN = 2;
const MAX = 98;

function Scene({ tone }: { tone: "before" | "after" }) {
  return (
    <div className={`${styles.scene} ${styles[tone]}`} aria-hidden="true">
      <span className={styles.sun} />
      <span className={`${styles.ridge} ${styles.ridgeFar}`} />
      <span className={`${styles.ridge} ${styles.ridgeMid}`} />
      <span className={`${styles.ridge} ${styles.ridgeNear}`} />
      <span className={styles.water} />
      <span className={styles.glow} />
    </div>
  );
}

export default function ImageCompare({ params }: DemoProps) {
  const start = clamp(Number(params.start ?? 50), MIN, MAX);
  const handleParam = clamp(Number(params.handle ?? 55), 0, 100);
  const lag = clamp(Number(params.lag ?? 30), 0, 100);
  const [target, setTarget] = useState(start);
  const [shown, setShown] = useState(start);
  const figure = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    setTarget(start);
    setShown(start);
  }, [start]);

  // 延迟跟随：lag 越大，分界线越慢才追上指针
  useEffect(() => {
    if (Math.abs(shown - target) < 0.15) return;
    const frame = window.requestAnimationFrame(() => {
      const follow = Math.max(0.04, 0.42 * (1 - lag / 100) + 0.04);
      setShown((current) => current + (target - current) * follow);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [shown, target, lag]);

  function positionFrom(clientX: number) {
    const rect = figure.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return target;
    return clamp(((clientX - rect.left) / rect.width) * 100, MIN, MAX);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    setTarget(positionFrom(event.clientX));
    event.preventDefault();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    setTarget(positionFrom(event.clientX));
  }

  function stopDrag() {
    dragging.current = false;
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === "ArrowLeft") { event.preventDefault(); setTarget((v) => clamp(v - step, MIN, MAX)); }
    else if (event.key === "ArrowRight") { event.preventDefault(); setTarget((v) => clamp(v + step, MIN, MAX)); }
    else if (event.key === "Home") { event.preventDefault(); setTarget(MIN); }
    else if (event.key === "End") { event.preventDefault(); setTarget(MAX); }
  }

  const style = {
    "--pos": `${shown}%`,
    "--knob": `${1.75 + (handleParam / 100) * 0.95}rem`,
  } as CSSProperties;

  return (
    <div className={styles.wrap}>
      <div className={styles.figure} ref={figure} style={style}>
        <Scene tone="after" />
        <div className={styles.beforeLayer}>
          <Scene tone="before" />
        </div>
        <span className={styles.tagLeft} aria-hidden="true">原图</span>
        <span className={styles.tagRight} aria-hidden="true">调整后</span>
        <div
          className={styles.handle}
          role="slider"
          tabIndex={0}
          aria-label="前后对比位置"
          aria-orientation="horizontal"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={Math.round(target)}
          aria-valuetext={`露出 ${Math.round(target)}%`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onDoubleClick={() => setTarget(50)}
          onKeyDown={handleKey}
        >
          <span className={styles.line} aria-hidden="true" />
          <span className={styles.knob} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </span>
        </div>
      </div>
      <p className={styles.hint} aria-hidden="true">拖动对比 · 双击复位</p>
    </div>
  );
}
