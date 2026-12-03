"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./wheel-picker.module.css";

const HOURS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function WheelPicker({ params }: DemoProps) {
  const snap = clamp(Number(params.snap ?? 55), 0, 100);
  const visible = clamp(Math.round(Number(params.visible ?? 5)), 3, 7);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const posRef = useRef(9);
  const velocityRef = useRef(0);
  const startYRef = useRef(0);
  const movedRef = useRef(false);
  const lastRef = useRef({ y: 0, time: 0 });
  const draggingRef = useRef(false);
  const reducedRef = useRef(false);

  const [pos, setPos] = useState(9);
  const [step, setStep] = useState(28);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setStep((rect.height || 150) / visible);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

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

  const active = clamp(Math.round(pos), 0, HOURS.length - 1);

  function animateTo(target: number) {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const from = posRef.current;
    const to = clamp(target, 0, HOURS.length - 1);
    if (reducedRef.current) {
      posRef.current = to;
      setPos(to);
      return;
    }
    const duration = 180 + (1 - snap / 100) * 560;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const next = from + (to - from) * easeOut(progress);
      posRef.current = next;
      setPos(next);
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
      else rafRef.current = 0;
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    draggingRef.current = true;
    movedRef.current = false;
    setDragging(true);
    velocityRef.current = 0;
    startYRef.current = event.clientY;
    lastRef.current = { y: event.clientY, time: performance.now() };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    if (!movedRef.current) {
      if (Math.abs(event.clientY - startYRef.current) < 4) return;
      movedRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const now = performance.now();
    const dy = event.clientY - lastRef.current.y;
    const dt = Math.max(8, now - lastRef.current.time);
    const ratio = -dy / step;
    let next = posRef.current + ratio;
    if (next < 0) next *= 0.32;
    if (next > HOURS.length - 1) next = HOURS.length - 1 + (next - (HOURS.length - 1)) * 0.32;
    velocityRef.current = velocityRef.current * 0.7 + (ratio / dt) * 0.3;
    lastRef.current = { y: event.clientY, time: now };
    posRef.current = next;
    setPos(next);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!movedRef.current) return;
    const projected = posRef.current + clamp(velocityRef.current * 90, -6, 6);
    animateTo(Math.round(clamp(projected, 0, HOURS.length - 1)));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const current = Math.round(posRef.current);
    let target: number | null = null;
    if (event.key === "ArrowUp") target = current - 1;
    else if (event.key === "ArrowDown") target = current + 1;
    else if (event.key === "PageUp") target = current - 5;
    else if (event.key === "PageDown") target = current + 5;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = HOURS.length - 1;
    if (target === null) return;
    event.preventDefault();
    animateTo(target);
  }

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="listbox"
      aria-label="小时选择"
      tabIndex={0}
      aria-activedescendant={`${uid}-hour-${active}`}
      data-dragging={dragging}
      style={{ "--unit": `${Math.min(1.15, Math.max(0.78, step / 26))}rem` } as React.CSSProperties}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>HOUR</span>
        <span>00 — 23</span>
      </div>
      <div className={styles.band} aria-hidden="true" style={{ blockSize: `${step}px` }} />
      {HOURS.map((hour, index) => {
        const delta = index - pos;
        const distance = Math.abs(delta);
        const scale = Math.max(0.7, 1.26 - distance * 0.14);
        const opacity = Math.max(0.1, 1 - distance * 0.3);
        return (
          <div
            key={hour}
            id={`${uid}-hour-${index}`}
            role="option"
            aria-selected={index === active}
            className={styles.item}
            data-active={index === active}
            onClick={() => {
              if (!movedRef.current) animateTo(index);
            }}
            style={{
              transform: `translate3d(0, calc(${delta * step}px - 50%), 0) scale(${scale})`,
              opacity,
            }}
          >
            {hour}
          </div>
        );
      })}
    </div>
  );
}
