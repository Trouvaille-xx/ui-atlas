"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./dial-knob.module.css";

const SPAN = 270;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function DialKnob({ params }: DemoProps) {
  const steps = clamp(Math.round(Number(params.steps ?? 12)), 8, 24);
  const friction = clamp(Number(params.friction ?? 45), 0, 100);
  const stepAngle = SPAN / (steps - 1);
  const [index, setIndex] = useState(0);
  const [dragAngle, setDragAngle] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [clicks, setClicks] = useState(0);
  const dial = useRef<HTMLDivElement | null>(null);
  const start = useRef({ pointer: 0, angle: 0 });
  const raw = useRef(0);
  const active = useRef(false);

  useEffect(() => {
    setIndex((current) => clamp(current, 0, steps - 1));
  }, [steps]);

  const safeIndex = clamp(index, 0, steps - 1);
  const litIndex = dragAngle !== null ? clamp(Math.round(dragAngle / stepAngle), 0, steps - 1) : safeIndex;
  const angle = dragAngle ?? safeIndex * stepAngle;
  const value = Math.round((litIndex / (steps - 1)) * 100);
  const duration = Math.round(160 + friction * 2.2);

  function pointerAngle(clientX: number, clientY: number) {
    const rect = dial.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = true;
    raw.current = safeIndex * stepAngle;
    start.current = {
      pointer: pointerAngle(event.clientX, event.clientY),
      angle: safeIndex * stepAngle,
    };
    setDragging(true);
    setDragAngle(raw.current);
    event.preventDefault();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!active.current) return;
    let delta = pointerAngle(event.clientX, event.clientY) - start.current.pointer;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    const sensitivity = 1 - (friction / 100) * 0.55;
    const max = (steps - 1) * stepAngle;
    let next = start.current.angle + delta * sensitivity;
    if (next < 0) next *= 0.3;
    else if (next > max) next = max + (next - max) * 0.3;
    raw.current = next;
    const nearest = Math.round(next / stepAngle) * stepAngle;
    const snapped = nearest + (next - nearest) * 0.35;
    const shown = clamp(snapped, -24, max + 24);
    const nextLit = clamp(Math.round(shown / stepAngle), 0, steps - 1);
    if (nextLit !== litIndex) setClicks((count) => count + 1);
    setDragAngle(shown);
  }

  function finish() {
    if (!active.current) return;
    active.current = false;
    setDragging(false);
    setDragAngle(null);
    setIndex(clamp(Math.round(raw.current / stepAngle), 0, steps - 1));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next = litIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = clamp(litIndex + 1, 0, steps - 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = clamp(litIndex - 1, 0, steps - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = steps - 1;
    else if (event.key === "PageUp") next = clamp(litIndex + 3, 0, steps - 1);
    else if (event.key === "PageDown") next = clamp(litIndex - 3, 0, steps - 1);
    else return;
    event.preventDefault();
    if (next !== litIndex) {
      setIndex(next);
      setClicks((count) => count + 1);
      setDragAngle(null);
    }
  }

  const style = {
    "--angle": `${angle.toFixed(2)}deg`,
    "--dur": `${duration}ms`,
  } as CSSProperties;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>旋钮</span>
        <span className={styles.note}>{value} / 100</span>
      </div>

      <div className={styles.dialWrap}>
        <div
          ref={dial}
          className={styles.dial}
          role="slider"
          tabIndex={0}
          aria-label="旋钮"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={`${value}，第 ${litIndex + 1} 档，共 ${steps} 档`}
          data-dragging={dragging}
          style={style}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finish}
          onPointerCancel={finish}
          onKeyDown={handleKeyDown}
        >
          <span className={styles.face} aria-hidden="true" />
          {Array.from({ length: steps }, (_, tickIndex) => (
            <span
              key={tickIndex}
              className={styles.tick}
              data-on={tickIndex <= litIndex}
              aria-hidden="true"
              style={{ "--a": `${(tickIndex * stepAngle).toFixed(2)}deg` } as CSSProperties}
            />
          ))}
          <span className={styles.rotor} aria-hidden="true" key={clicks}>
            <span className={styles.needle} />
          </span>
          <span className={styles.readout} aria-hidden="true">
            <span className={styles.value}>{value}</span>
            <span className={styles.unit}>%</span>
          </span>
        </div>
      </div>
    </div>
  );
}
