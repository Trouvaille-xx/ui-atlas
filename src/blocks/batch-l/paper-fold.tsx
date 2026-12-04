"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./paper-fold.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function PaperFold({ params }: DemoProps) {
  const creases = clamp(Math.round(Number(params.folds ?? 2)), 2, 3);
  const ease = clamp(Number(params.ease ?? 55), 0, 100);
  const panels = creases + 1;
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const sheet = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const start = useRef({ x: 0, y: 0, progress: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    progressRef.current = 0;
    setProgress(0);
  }, [creases]);

  function put(next: number) {
    progressRef.current = next;
    setProgress(next);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY, progress: progressRef.current };
    setDragging(true);
    event.preventDefault();
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const width = sheet.current?.getBoundingClientRect().width || 240;
    const delta = (start.current.x - event.clientX) + (event.clientY - start.current.y) * 0.5;
    put(clamp(start.current.progress + delta / (width * 0.9), 0, 1));
  }

  function handlePointerUp() {
    if (!dragging) return;
    setDragging(false);
    put(progressRef.current > 0.42 ? 1 : 0);
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      put(clamp(progressRef.current + 0.12, 0, 1));
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      put(clamp(progressRef.current - 0.12, 0, 1));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      put(progressRef.current > 0.5 ? 0 : 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      put(0);
    } else if (event.key === "End") {
      event.preventDefault();
      put(1);
    }
  }

  const duration = Math.round(620 - ease * 3.2);
  const easing = ease > 50 ? "cubic-bezier(0.3, 1.28, 0.4, 1)" : "cubic-bezier(0.3, 0.9, 0.4, 1)";
  const transition = dragging || reduced.current ? "none" : `transform ${duration}ms ${easing}`;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>信纸</span>
        <span className={styles.state} aria-live="polite">
          {progress > 0.98 ? "折好了" : progress > 0.02 ? `${Math.round(progress * 100)}%` : "展开"}
        </span>
      </div>

      <div
        className={styles.stage}
        role="slider"
        tabIndex={0}
        aria-label="信纸折叠，向左下拖动或方向键折叠"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={progress > 0.5 ? "已折起" : "展开"}
        data-dragging={dragging}
        style={{ perspective: `${820 + ease * 5}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKey}
      >
        <div className={styles.sheet} ref={sheet} style={{ "--panels": panels } as React.CSSProperties}>
          {Array.from({ length: panels }, (_, index) => {
            const local = index === 0 ? 0 : clamp(progress * creases - (creases - index), 0, 1);
            return (
              <div
                key={`${creases}-${index}`}
                className={styles.panel}
                style={{
                  left: `${(index * 100) / panels}%`,
                  width: `${100 / panels}%`,
                  transform: `rotateY(${(-180 * local).toFixed(2)}deg)`,
                  transition,
                  zIndex: local > 0 ? 10 + index : index,
                }}
              >
                <div className={styles.face}>
                  {index === 0 ? <span className={styles.stamp}>LETTER</span> : null}
                  <span className={styles.line} />
                  <span className={styles.line} />
                  <span className={styles.line} />
                  {index === panels - 1 ? <span className={styles.foldMark}>按住向右下拖</span> : null}
                </div>
                <div className={styles.back}>
                  <div className={styles.backInner}>
                    <span className={styles.backLine} />
                    <span className={styles.backLine} />
                    <span className={styles.backText}>背面</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
