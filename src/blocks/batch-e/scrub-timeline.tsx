"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./scrub-timeline.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function ScrubTimeline({ params }: DemoProps) {
  const frames = clamp(Math.round(Number(params.frames ?? 5)), 4, 8);
  const snap = clamp(Number(params.snap ?? 55), 0, 100);
  const max = frames - 1;

  const [pos, setPos] = useState(Math.floor(max / 2));
  const [dragging, setDragging] = useState(false);
  const [railW, setRailW] = useState(0);

  const railRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(pos);
  const reducedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const measure = () => setRailW(rail.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const next = Math.min(posRef.current, frames - 1);
    posRef.current = next;
    setPos(next);
  }, [frames]);

  const t = max > 0 ? pos / max : 0;
  const frame = Math.round(pos);
  const duration = reducedRef.current ? 0 : 520 - snap * 3;

  function put(next: number) {
    const value = clamp(next, 0, max);
    posRef.current = value;
    setPos(value);
  }

  function ratio(clientX: number) {
    const rail = railRef.current;
    if (!rail) return posRef.current;
    const rect = rail.getBoundingClientRect();
    return clamp((clientX - rect.left) / rect.width, 0, 1) * max;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    put(ratio(event.clientX));
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragging) put(ratio(event.clientX));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    put(Math.round(posRef.current));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const current = Math.round(posRef.current);
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = current + 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = max;
    if (next === null) return;
    event.preventDefault();
    put(next);
  }

  return (
    <div
      className={styles.root}
      data-dragging={dragging}
      style={{ "--scrub-duration": `${duration}ms` } as React.CSSProperties}
    >
      <div className={styles.scene} aria-hidden="true">
        <span className={styles.sunTrack} style={{ transform: `translate3d(${t * 24}%, ${-t * 26}%, 0)` }}>
          <span className={styles.sun} style={{ transform: `scale(${0.74 + t * 0.34})` }} />
        </span>
        <span className={styles.mountain} style={{ transform: `translate3d(${-t * 10}%, 0, 0) scaleY(${0.72 + t * 0.4})` }} />
        <span className={styles.ground} style={{ transform: `scaleX(${0.55 + t * 0.45})` }} />
        <span className={styles.bars}>
          {[0, 1, 2, 3].map((bar) => (
            <span
              key={bar}
              style={{ transform: `scaleY(${0.25 + t * 0.55 + bar * 0.06})`, opacity: 0.35 + t * 0.3 }}
            />
          ))}
        </span>
        <span className={styles.sceneTag}>{`FRAME ${String(frame + 1).padStart(2, "0")}`}</span>
      </div>

      <div className={styles.meta}>
        <span>SCRUB · TIMELINE</span>
        <span>{`${String(frame + 1).padStart(2, "0")} / ${String(frames).padStart(2, "0")}`}</span>
      </div>

      <div
        className={styles.rail}
        role="slider"
        tabIndex={0}
        aria-label="时间轴擦洗"
        aria-valuemin={1}
        aria-valuemax={frames}
        aria-valuenow={frame + 1}
        aria-valuetext={`第 ${frame + 1} 帧`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div ref={railRef} className={styles.lane}>
          <span className={styles.track} />
          {Array.from({ length: frames }, (_, index) => (
            <span
              key={index}
              className={styles.tick}
              data-active={index === frame}
              style={{ left: `${(index / max) * 100}%` }}
            >
              <i />
              <b>{String(index + 1).padStart(2, "0")}</b>
            </span>
          ))}
          <span
            className={styles.playhead}
            style={{ transform: `translate3d(${t * railW}px, -50%, 0)` }}
          />
        </div>
      </div>

      <span className={styles.srOnly} aria-live="polite">
        {`第 ${frame + 1} 帧`}
      </span>
    </div>
  );
}
