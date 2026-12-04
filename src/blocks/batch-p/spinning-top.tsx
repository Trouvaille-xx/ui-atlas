"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./spinning-top.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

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
    const decay = 0.992 - (friction / 100) * 0.001;
    const tick = () => {
      const next = speedRef.current * decay;
      speedRef.current = next;
      if (Math.abs(next) < 0.06) {
        speedRef.current = 0;
        setSpeed(0);
        setFallen(true);
        setLean(0.9);
        setAngle(angleRef.current);
        raf.current = 0;
        return;
      }
      angleRef.current += next * 0.9;
      phase.current += next * 0.7;
      const wobble = Math.sin(phase.current) * Math.min(0.4, 0.08 + (1 - Math.min(1, Math.abs(next) / 7)) * 0.3);
      setSpeed(next);
      setAngle(angleRef.current);
      setLean(wobble);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  function fling() {
    speedRef.current = Math.max(speedRef.current, 3 + spinParam * 0.07);
    setFallen(false);
    loop();
  }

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
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragging.current = true;
          lastX.current = event.clientX;
          cancelAnimationFrame(raf.current);
        }}
        onPointerMove={(event) => {
          if (!dragging.current) return;
          const dx = event.clientX - lastX.current;
          lastX.current = event.clientX;
          speedRef.current = clamp(speedRef.current + dx * 0.09, -16, 16);
          setFallen(false);
          loop();
        }}
        onPointerUp={() => { if (!dragging.current) return; dragging.current = false; loop(); }}
        onPointerCancel={() => { dragging.current = false; loop(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") { event.preventDefault(); speedRef.current = clamp(speedRef.current + 1.2, -16, 16); setFallen(false); loop(); }
          else if (event.key === "ArrowLeft") { event.preventDefault(); speedRef.current = clamp(speedRef.current - 1.2, -16, 16); setFallen(false); loop(); }
          else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); fling(); }
          else if (event.key === "Escape") { event.preventDefault(); speedRef.current = 0; setFallen(false); setLean(0); }
        }}
      >
        <span
          className={styles.shadow}
          style={{ transform: `translate(-50%, 0) scaleX(${(1 + Math.min(0.5, Math.abs(speed) * 0.05)).toFixed(2)})`, opacity: 0.18 + Math.min(0.3, Math.abs(speed) * 0.03) }}
          aria-hidden="true"
        />
        <span
          className={styles.topWrap}
          data-fallen={fallen}
          style={{ transform: `rotateZ(${fallen ? 74 : (lean * 36).toFixed(1)}deg) translateX(${fallen ? 1.1 : 0}rem)` }}
          aria-hidden="true"
        >
          <span className={styles.stem} />
          <span className={styles.cone} style={{ transform: `rotate(${angle.toFixed(1)}deg)` }}>
            <span className={styles.tip} />
          </span>
        </span>
      </div>
    </div>
  );
}
