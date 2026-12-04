"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./spinning-top.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const BODY = "M33 46 Q33 40 40 40 L80 40 Q87 40 87 46 L64 100 Q61 108 58 100 Z";
const STRIPE_GAP = 12;

export default function SpinningTop({ params }: DemoProps) {
  const spinParam = clamp(Number(params.spin ?? 55), 0, 100);
  const friction = clamp(Number(params.friction ?? 55), 0, 100);
  const [angle, setAngle] = useState(0);
  const [lean, setLean] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [fallen, setFallen] = useState(false);
  const angleRef = useRef(0);
  const speedRef = useRef(0);
  const phase = useRef(0);
  const raf = useRef(0);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const reduced = useRef(false);
  const clipId = useId().replace(/:/g, "");

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function loop() {
    cancelAnimationFrame(raf.current);
    if (reduced.current) {
      speedRef.current = 0;
      setSpeed(0);
      setFallen(false);
      setLean(0);
      return;
    }
    const decay = 0.987 - friction * 0.00012;
    const tick = () => {
      const next = speedRef.current * decay;
      speedRef.current = next;
      if (Math.abs(next) < 0.06) {
        speedRef.current = 0;
        setSpeed(0);
        setFallen(true);
        setLean(0);
        setAngle(angleRef.current);
        raf.current = 0;
        return;
      }
      angleRef.current += next;
      phase.current += next * 0.7;
      const ratio = Math.min(1, Math.abs(next) / 7);
      setSpeed(next);
      setAngle(angleRef.current);
      setLean(Math.sin(phase.current) * (0.07 + (1 - ratio) * 0.36));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  function fling() {
    speedRef.current = Math.max(speedRef.current, 3 + spinParam * 0.07);
    setFallen(false);
    loop();
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    lastX.current = event.clientX;
    cancelAnimationFrame(raf.current);
    setFallen(false);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const step = event.clientX - lastX.current;
    lastX.current = event.clientX;
    speedRef.current = clamp(speedRef.current + step * 0.09, -12, 12);
    setFallen(false);
    loop();
  }

  function handlePointerUp() {
    if (!dragging.current) return;
    dragging.current = false;
    loop();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      speedRef.current = clamp(speedRef.current + 1.2, -12, 12);
      setFallen(false);
      loop();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      speedRef.current = clamp(speedRef.current - 1.2, -12, 12);
      setFallen(false);
      loop();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fling();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelAnimationFrame(raf.current);
      speedRef.current = 0;
      setSpeed(0);
      setFallen(false);
      setLean(0);
    }
  }

  const offset = ((angle * 0.55) % STRIPE_GAP + STRIPE_GAP) % STRIPE_GAP;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>陀螺</span>
        <span className={styles.state} aria-live="polite">{fallen ? "已倒下" : speed > 0.1 ? "旋转中" : "静止"}</span>
      </div>
      <div
        className={styles.stage}
        role="slider"
        tabIndex={0}
        aria-label="陀螺，拖动或方向键给它加速"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamp(Math.abs(speed) * 10, 0, 100))}
        data-fallen={fallen}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <span
          className={styles.shadow}
          aria-hidden="true"
          style={{
            transform: `translateX(-50%) translateX(${fallen ? 24 : lean * 14}px) scaleX(${(1 + Math.min(0.45, Math.abs(speed) * 0.045)).toFixed(2)})`,
            opacity: fallen ? 0.2 : 0.16 + Math.min(0.16, Math.abs(speed) * 0.025),
          }}
        />
        <span
          className={styles.topWrap}
          aria-hidden="true"
          style={{
            transform: fallen ? "translateX(1.4rem) rotate(78deg)" : `translateX(${lean * 6}px) rotate(${lean * 9}deg)`,
            transition: fallen ? "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
          }}
        >
          <svg viewBox="0 0 120 130" className={styles.svg}>
            <defs>
              <clipPath id={clipId}>
                <path d={BODY} />
              </clipPath>
            </defs>
            <path d={BODY} className={styles.body} />
            <g clipPath={`url(#${clipId})`}>
              <g transform={`translate(${offset.toFixed(2)} 0)`}>
                {Array.from({ length: 20 }, (_, index) => {
                  const x = -48 + index * STRIPE_GAP;
                  return <line key={index} x1={x} y1="38" x2={x} y2="112" className={index % 4 === 0 ? styles.accentStripe : styles.stripe} />;
                })}
              </g>
            </g>
            <ellipse cx="60" cy="42" rx="16" ry="4.2" className={styles.cap} />
            <rect x="57.4" y="14" width="5.2" height="28" rx="2.6" className={styles.stem} />
            <circle cx="60" cy="13.5" r="4.2" className={styles.knob} />
            <path d="M56.5 103 L60 111 L63.5 103 Z" className={styles.tip} />
            <path d={BODY} className={styles.outline} />
          </svg>
        </span>
      </div>
    </div>
  );
}
