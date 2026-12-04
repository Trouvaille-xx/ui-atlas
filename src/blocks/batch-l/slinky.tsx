"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./slinky.module.css";

const REST = 210;
const TOP = 40;
const CENTER = 100;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function springPath(length: number, coils: number) {
  const amplitude = 24;
  const steps = coils * 2;
  const parts: string[] = ["M 0 0"];
  for (let index = 1; index <= steps; index += 1) {
    const y = (length / steps) * index;
    const x = index % 2 === 0 ? amplitude : -amplitude;
    parts.push(`L ${x} ${y}`);
  }
  parts.push(`L 0 ${length}`);
  return parts.join(" ");
}

export default function Slinky({ params }: DemoProps) {
  const stiffness = clamp(Number(params.stiffness ?? 55), 0, 100);
  const damping = clamp(Number(params.damping ?? 55), 0, 100);
  const [ex, setEx] = useState(0);
  const [ey, setEy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const stage = useRef<HTMLDivElement | null>(null);
  const exRef = useRef(0);
  const eyRef = useRef(0);
  const vel = useRef({ x: 0, y: 0 });
  const start = useRef({ x: 0, y: 0, ex: 0, ey: 0 });
  const lastMove = useRef({ ex: 0, ey: 0 });
  const raf = useRef(0);
  const reduced = useRef(false);

  const path = useMemo(() => springPath(REST, 9), []);
  const k = 0.012 + stiffness * 0.0012;
  const c = 0.012 + damping * 0.0009;

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function put(nextEx: number, nextEy: number) {
    exRef.current = nextEx;
    eyRef.current = nextEy;
    setEx(nextEx);
    setEy(nextEy);
  }

  function run() {
    cancelAnimationFrame(raf.current);
    if (reduced.current) {
      put(0, 0);
      vel.current = { x: 0, y: 0 };
      return;
    }
    const tick = () => {
      vel.current.x += -k * exRef.current - c * vel.current.x;
      vel.current.y += -k * eyRef.current - c * vel.current.y;
      put(exRef.current + vel.current.x, eyRef.current + vel.current.y);
      if (
        Math.abs(exRef.current) + Math.abs(eyRef.current) > 0.3 ||
        Math.abs(vel.current.x) + Math.abs(vel.current.y) > 0.3
      ) {
        raf.current = requestAnimationFrame(tick);
      } else {
        put(0, 0);
        vel.current = { x: 0, y: 0 };
        raf.current = 0;
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function scaleFactor() {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return 1;
    return Math.min(rect.width / 200, rect.height / 360) || 1;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    cancelAnimationFrame(raf.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY, ex: exRef.current, ey: eyRef.current };
    lastMove.current = { ex: exRef.current, ey: eyRef.current };
    vel.current = { x: 0, y: 0 };
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const scale = scaleFactor();
    const dx = (event.clientX - start.current.x) / scale;
    const dy = (event.clientY - start.current.y) / scale;
    const nextEx = clamp(start.current.ex + dx, -70, 70);
    const nextEy = clamp(start.current.ey + (start.current.y - event.clientY) / scale, -94, 126);
    vel.current = { x: (nextEx - lastMove.current.ex) * 0.35, y: (nextEy - lastMove.current.ey) * 0.35 };
    lastMove.current = { ex: nextEx, ey: nextEy };
    put(nextEx, nextEy);
  }

  function release() {
    if (!dragging) return;
    setDragging(false);
    run();
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 10;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    if (event.key === "ArrowLeft") { event.preventDefault(); put(clamp(exRef.current - step, -70, 70), eyRef.current); }
    else if (event.key === "ArrowRight") { event.preventDefault(); put(clamp(exRef.current + step, -70, 70), eyRef.current); }
    else if (event.key === "ArrowUp") { event.preventDefault(); put(exRef.current, clamp(eyRef.current + step, -94, 126)); }
    else if (event.key === "ArrowDown") { event.preventDefault(); put(exRef.current, clamp(eyRef.current - step, -94, 126)); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); run(); }
  }

  const stretch = Math.max(0.4, (REST + ey) / REST);
  const skew = (Math.atan2(ex, REST * stretch) * 180) / Math.PI;
  const knobX = CENTER + ex;
  const knobY = TOP + REST + ey;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>弹簧</span>
        <span className={styles.state} aria-live="polite">{dragging ? "拉伸中" : Math.abs(ex) + Math.abs(ey) > 1 ? "回弹中" : "静止"}</span>
      </div>
      <div
        className={styles.stage}
        ref={stage}
        role="slider"
        tabIndex={0}
        aria-label="弹簧，按住拖动或方向键拉伸"
        aria-valuemin={40}
        aria-valuemax={170}
        aria-valuenow={Math.round(stretch * 100)}
        aria-valuetext={`长度 ${Math.round(stretch * 100)}%`}
        data-dragging={dragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={handleKey}
      >
        <svg className={styles.svg} viewBox="0 0 200 360" aria-hidden="true" focusable="false">
          <circle className={styles.anchor} cx={CENTER} cy={TOP} r={7} />
          <g transform={`translate(${CENTER} ${TOP})`}>
            <g className={styles.spring} style={{ transform: `skewX(${skew.toFixed(2)}deg) scaleY(${stretch.toFixed(3)})` }}>
              <path className={styles.coil} d={path} />
            </g>
          </g>
          <g className={styles.knob} style={{ transform: `translate(${knobX.toFixed(2)}px, ${knobY.toFixed(2)}px)` }}>
            <circle r={11} />
            <circle className={styles.knobDot} r={3.5} />
          </g>
        </svg>
      </div>
    </div>
  );
}
