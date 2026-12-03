"use client";

import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./gauge-pointer.module.css";

const START = -120;
const SPAN = 240;
const CX = 120;
const CY = 130;
const R = 96;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function point(angle: number, radius: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: CX + radius * Math.sin(rad), y: CY - radius * Math.cos(rad) };
}

function arcPath(from: number, to: number, radius = R) {
  const a = point(from, radius);
  const b = point(to, radius);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

const TICKS = Array.from({ length: 21 }, (_, index) => index);

export default function GaugePointer({ params }: DemoProps) {
  const target = clamp(Number(params.target ?? 65), 0, 100);
  const snap = clamp(Number(params.snap ?? 45), 0, 100);
  const step = 5 + Math.round(snap * 0.15);
  const zone = 8;
  const low = clamp(target - zone, 0, 100);
  const high = clamp(target + zone, 0, 100);
  const duration = Math.round(120 + snap * 1.8);

  const [value, setValue] = useState(target);
  const [dragging, setDragging] = useState(false);
  const gauge = useRef<HTMLDivElement | null>(null);
  const active = useRef(false);
  const raw = useRef(target);

  const display = Math.round(value);
  const angle = START + (clamp(value, -6, 106) / 100) * SPAN;
  const inZone = display >= low && display <= high;

  function valueFrom(clientX: number, clientY: number) {
    const rect = gauge.current?.getBoundingClientRect();
    if (!rect) return value;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * (CY / 150);
    const deg = (Math.atan2(clientX - cx, cy - clientY) * 180) / Math.PI;
    const rawValue = ((deg - START) / SPAN) * 100;
    let shown = rawValue;
    if (shown < 0) shown *= 0.28;
    else if (shown > 100) shown = 100 + (shown - 100) * 0.28;
    const nearest = Math.round(shown / step) * step;
    return clamp(nearest + (shown - nearest) * 0.35, -10, 110);
  }

  function settle() {
    active.current = false;
    setDragging(false);
    setValue(clamp(Math.round(raw.current / step) * step, 0, 100));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    active.current = true;
    const next = valueFrom(event.clientX, event.clientY);
    raw.current = next;
    setValue(next);
    setDragging(true);
    event.preventDefault();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!active.current) return;
    const next = valueFrom(event.clientX, event.clientY);
    raw.current = next;
    setValue(next);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next = display;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = clamp(display + step, 0, 100);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = clamp(display - step, 0, 100);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;
    else return;
    event.preventDefault();
    setValue(next);
  }

  const style = {
    "--angle": `${angle.toFixed(2)}deg`,
    "--dur": `${duration}ms`,
  } as CSSProperties;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>仪表</span>
        <span className={styles.target}>目标 {Math.round(target)}</span>
      </div>

      <div
        ref={gauge}
        className={styles.gauge}
        role="slider"
        tabIndex={0}
        aria-label="仪表指针"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={display}
        aria-valuetext={`${display}${inZone ? "，在目标区间" : ""}`}
        data-hit={inZone}
        data-dragging={dragging}
        style={style}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={settle}
        onPointerCancel={settle}
        onKeyDown={handleKeyDown}
      >
        <svg className={styles.arc} viewBox="0 0 240 150" aria-hidden="true" focusable="false">
          <path className={styles.track} d={arcPath(START, START + SPAN)} />
          <path className={styles.zone} d={arcPath(START + (low / 100) * SPAN, START + (high / 100) * SPAN)} />
          {TICKS.map((index) => {
            const tickAngle = START + (index / 20) * SPAN;
            const outer = point(tickAngle, R - 14);
            const inner = point(tickAngle, R - (index % 5 === 0 ? 25 : 20));
            return (
              <line
                key={index}
                className={styles.tick}
                data-on={index / 20 <= display / 100}
                x1={inner.x.toFixed(2)}
                y1={inner.y.toFixed(2)}
                x2={outer.x.toFixed(2)}
                y2={outer.y.toFixed(2)}
              />
            );
          })}
          <g className={styles.needle}>
            <line x1={CX} y1={CY} x2={CX} y2={CY - R + 18} />
            <circle cx={CX} cy={CY - R + 18} r={4.5} />
          </g>
          <circle className={styles.cap} cx={CX} cy={CY} r={7} />
        </svg>

        <span className={styles.readout} aria-hidden="true">
          <span className={styles.value}>{display}</span>
          <span className={styles.unit}>{inZone ? "在目标区间" : `目标 ${low}–${high}`}</span>
        </span>
      </div>
    </div>
  );
}
