"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "./types";
import styles from "./elastic-slider.module.css";

const MIN = 0;
const MAX = 100;
const STEP = 10;
const START = 0.6;
const TICKS = Array.from({ length: 11 }, (_, i) => i * 10);

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const toValue = (ratio: number) => MIN + ratio * (MAX - MIN);
const toRatio = (value: number) => (value - MIN) / (MAX - MIN);
const snapValue = (value: number) => clamp(Math.round(value / STEP) * STEP, MIN, MAX);

const KEY_DELTAS: Record<string, number> = {
  ArrowRight: STEP,
  ArrowUp: STEP,
  ArrowLeft: -STEP,
  ArrowDown: -STEP,
  PageUp: STEP * 2,
  PageDown: -STEP * 2,
};

export default function ElasticSlider({ params }: DemoProps) {
  const tension = clamp(Number(params.tension ?? 55), 0, 100);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(START);
  const targetRef = useRef(START);
  const draggingRef = useRef(false);
  const rafRef = useRef(0);
  const reducedRef = useRef(false);

  const [pos, setPos] = useState(START);
  const [stretch, setStretch] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [trackW, setTrackW] = useState(0);

  // 张力越大，跟随越慢、拉伸越明显；0 时接近直接跟手。
  const follow = 0.34 - tension * 0.0018;
  const gain = 1.6 + tension * 0.03;
  const followRef = useRef(follow);
  const gainRef = useRef(gain);
  followRef.current = follow;
  gainRef.current = gain;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setTrackW(track.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  function tick() {
    const target = targetRef.current;
    let next = target;
    if (!reducedRef.current) {
      next = posRef.current + (target - posRef.current) * followRef.current;
      if (Math.abs(target - next) < 0.0012) next = target;
    }
    posRef.current = next;
    setPos(next);
    setStretch(reducedRef.current ? 0 : Math.min(0.9, Math.abs(target - next) * gainRef.current));
    if (next !== target || draggingRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = 0;
      setStretch(0);
    }
  }

  function start() {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
  }

  function pointerRatio(clientX: number) {
    const track = trackRef.current;
    if (!track) return targetRef.current;
    const rect = track.getBoundingClientRect();
    if (!rect.width) return targetRef.current;
    return clamp((clientX - rect.left) / rect.width, 0, 1);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setDragging(true);
    targetRef.current = pointerRatio(event.clientX);
    start();
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    targetRef.current = pointerRatio(event.clientX);
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    targetRef.current = toRatio(snapValue(toValue(targetRef.current)));
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    start();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    let next: number;
    if (event.key in KEY_DELTAS) {
      next = clamp(snapValue(toValue(targetRef.current)) + KEY_DELTAS[event.key], MIN, MAX);
    } else if (event.key === "Home") {
      next = MIN;
    } else if (event.key === "End") {
      next = MAX;
    } else {
      return;
    }
    event.preventDefault();
    targetRef.current = toRatio(next);
    start();
  }

  const value = Math.round(toValue(pos));
  const stretchSafe = Math.min(stretch, 0.9);
  const thumbX = pos * trackW;

  return (
    <div className={styles.slider} data-dragging={dragging} data-ready={trackW > 0}>
      <div className={styles.readout}>
        <span className={styles.value}>{value}</span>
        <span className={styles.range} aria-hidden="true">
          00 — 100
        </span>
      </div>

      <div
        className={styles.rail}
        role="slider"
        tabIndex={0}
        aria-label="弹性滑杆"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={value}
        aria-valuetext={`${value}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={handleKeyDown}
      >
        <div ref={trackRef} className={styles.track}>
          <span
            className={styles.fill}
            style={{ transform: `scaleX(${pos}) scaleY(${1 + stretchSafe * 2.2})` }}
          />
          <span className={styles.ticks} aria-hidden="true">
            {TICKS.map((tick) => (
              <span
                key={tick}
                className={styles.tick}
                data-major={tick % 50 === 0}
                style={{ left: `${tick}%` }}
              />
            ))}
          </span>
          <span
            className={styles.thumb}
            aria-hidden="true"
            style={{
              transform: `translate3d(${thumbX}px, -50%, 0) scaleX(${
                1 + stretchSafe * 0.45
              }) scaleY(${1 - stretchSafe * 0.18})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
