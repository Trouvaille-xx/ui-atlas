"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./vinyl-scratch.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function VinylScratch({ params }: DemoProps) {
  const friction = clamp(Number(params.friction ?? 55), 0, 100);
  const inertia = clamp(Number(params.inertia ?? 55), 0, 100);
  const [angle, setAngle] = useState(0);
  const [wobble, setWobble] = useState(0);
  const disc = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const vel = useRef(0);
  const raf = useRef(0);
  const dragging = useRef(false);
  const last = useRef({ pointer: 0, time: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function loop() {
    cancelAnimationFrame(raf.current);
    if (reduced.current) {
      vel.current = 0;
      return;
    }
    const decay = 0.994 - (friction / 100) * 0.006;
    const tick = () => {
      if (!dragging.current) {
        vel.current *= decay;
        angleRef.current += vel.current;
        setAngle(angleRef.current);
        setWobble(Math.sin(angleRef.current * 0.05) * Math.min(1, Math.abs(vel.current) * 0.4));
      }
      if (Math.abs(vel.current) > 0.02) raf.current = requestAnimationFrame(tick);
      else {
        vel.current = 0;
        setWobble(0);
        raf.current = 0;
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function pointerAngle(clientX: number, clientY: number) {
    const rect = disc.current?.getBoundingClientRect();
    if (!rect) return 0;
    return (Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2)) * 180) / Math.PI;
  }

  function handleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    cancelAnimationFrame(raf.current);
    last.current = { pointer: pointerAngle(event.clientX, event.clientY), time: performance.now() };
    event.preventDefault();
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const pointer = pointerAngle(event.clientX, event.clientY);
    let delta = pointer - last.current.pointer;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    const now = performance.now();
    const speed = (delta / Math.max(1, now - last.current.time)) * 16;
    vel.current = speed * (0.4 + (inertia / 100) * 1.2);
    angleRef.current += delta;
    last.current = { pointer, time: now };
    setAngle(angleRef.current);
    setWobble(Math.sin(angleRef.current * 0.05) * Math.min(1, Math.abs(vel.current) * 0.4));
  }

  function handleUp() {
    if (!dragging.current) return;
    dragging.current = false;
    loop();
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      vel.current = clamp(vel.current + 0.8, -6, 6);
      loop();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      vel.current = clamp(vel.current - 0.8, -6, 6);
      loop();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      vel.current = 4;
      loop();
    } else if (event.key === "Escape") {
      event.preventDefault();
      vel.current = 0;
      cancelAnimationFrame(raf.current);
    }
  }

  const speed = Math.abs(vel.current);
  const armAngle = -16 + ((angleRef.current % 360) / 360) * 10;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>唱盘</span>
        <span className={styles.state} aria-live="polite">{dragging.current ? "搓碟中" : speed > 1.5 ? "旋转中" : speed > 0.05 ? "减速中" : "停转"}</span>
      </div>
      <div
        className={styles.stage}
        role="slider"
        tabIndex={0}
        aria-label="唱盘，拖动搓碟，方向键加速"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamp(vel.current * 14, -100, 100))}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onKeyDown={handleKey}
      >
        <div
          ref={disc}
          className={styles.disc}
          style={{ transform: `rotate(${angle.toFixed(2)}deg) translateY(${(wobble * 2).toFixed(2)}px)` }}
          aria-hidden="true"
        >
          <span className={styles.grooves} />
          <span className={styles.label}>ATLAS · 33⅓</span>
          <span className={styles.hole} />
        </div>
        <span className={styles.ripple} data-hot={speed > 2.2} aria-hidden="true" />
        <span className={styles.arm} style={{ transform: `rotate(${armAngle.toFixed(2)}deg)` }} aria-hidden="true">
          <span className={styles.armBase} />
          <span className={styles.armLine} />
        </span>
      </div>
    </div>
  );
}
