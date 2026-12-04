"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./balance-scale.module.css";

const WEIGHTS = [
  { label: "500", mass: 0.5 },
  { label: "300", mass: 0.3 },
  { label: "200", mass: 0.2 },
];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
type Side = "left" | "right" | null;

export default function BalanceScale({ params }: DemoProps) {
  const damping = clamp(Number(params.damping ?? 55), 0, 100);
  const tolerance = clamp(Number(params.tolerance ?? 55), 0, 100);
  const [placed, setPlaced] = useState<Side[]>(["left", "right", null]);
  const [angle, setAngle] = useState(0);
  const [ghost, setGhost] = useState<{ id: number; x: number; y: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<number | null>(null);
  const angleRef = useRef(0);
  const velocity = useRef(0);
  const rafRef = useRef(0);
  const reducedRef = useRef(false);

  const toleranceKg = 0.02 + (tolerance / 100) * 0.15;
  const leftMass = WEIGHTS.reduce((sum, item, index) => sum + (placed[index] === "left" ? item.mass : 0), 0);
  const rightMass = WEIGHTS.reduce((sum, item, index) => sum + (placed[index] === "right" ? item.mass : 0), 0);
  const diff = leftMass - rightMass;
  const balanced = Math.abs(diff) <= toleranceKg;
  const target = balanced ? 0 : clamp(-diff * 42, -20, 20);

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
    cancelAnimationFrame(rafRef.current);
    if (reducedRef.current) {
      angleRef.current = target;
      setAngle(target);
      return;
    }
    const run = () => {
      const current = angleRef.current;
      let velocityNext = velocity.current + (target - current) * 0.14;
      velocityNext *= 0.9 - (damping / 100) * 0.24;
      const next = current + velocityNext;
      if (Math.abs(target - next) < 0.08 && Math.abs(velocityNext) < 0.08) {
        angleRef.current = target;
        setAngle(target);
        rafRef.current = 0;
        return;
      }
      angleRef.current = next;
      velocity.current = velocityNext;
      setAngle(next);
      rafRef.current = requestAnimationFrame(run);
    };
    rafRef.current = requestAnimationFrame(run);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, damping]);

  function localPoint(event: React.PointerEvent) {
    const rect = panelRef.current?.getBoundingClientRect();
    return rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : { x: 0, y: 0 };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>, id: number) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = id;
    setGhost({ id, ...localPoint(event) });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    if (dragRef.current === null) return;
    setGhost({ id: dragRef.current, ...localPoint(event) });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>, id: number) {
    if (dragRef.current === null) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const point = localPoint(event);
    const hit = (node: HTMLDivElement | null) => {
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      const panel = panelRef.current?.getBoundingClientRect();
      if (!panel) return false;
      const x = point.x + panel.left;
      const y = point.y + panel.top;
      return x >= rect.left - 18 && x <= rect.right + 18 && y >= rect.top - 18 && y <= rect.bottom + 24;
    };
    const side: Side = hit(leftRef.current) ? "left" : hit(rightRef.current) ? "right" : null;
    setPlaced((current) => current.map((value, index) => (index === id ? side : value)));
    dragRef.current = null;
    setGhost(null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, id: number) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setPlaced((current) => current.map((value, index) => {
      if (index !== id) return value;
      return value === null ? "left" : value === "left" ? "right" : null;
    }));
  }

  function chip(id: number, floating = false) {
    const side = placed[id];
    const hidden = ghost?.id === id;
    return (
      <button
        key={id}
        type="button"
        className={styles.chip}
        data-floating={floating}
        aria-label={`${WEIGHTS[id].label} 克砝码，按回车切换托盘`}
        style={hidden ? { opacity: 0 } : undefined}
        onPointerDown={(event) => handlePointerDown(event, id)}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => handlePointerUp(event, id)}
        onPointerCancel={(event) => handlePointerUp(event, id)}
        onKeyDown={(event) => handleKeyDown(event, id)}
      >
        <span>{WEIGHTS[id].label}</span>
        <small>g</small>
        <i data-side={side} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>BALANCE · SCALE</span>
        <span>{balanced ? "BALANCED" : diff > 0 ? "LEFT HEAVY" : diff < 0 ? "RIGHT HEAVY" : "EMPTY"}</span>
      </div>
      <div ref={panelRef} className={styles.panel} data-balanced={balanced}>
        <span className={styles.base} aria-hidden="true" />
        <span className={styles.post} aria-hidden="true" />
        <div className={styles.beam} style={{ transform: `rotate(${angle}deg)` }}>
          <span className={styles.arm} />
          <div ref={leftRef} className={styles.panWrap} data-side="left">
            <span className={styles.pan} />
            <div className={styles.panInner} style={{ transform: `rotate(${-angle}deg)` }}>
              <div className={styles.panChips}>{[0, 1, 2].filter((id) => placed[id] === "left").map((id) => chip(id))}</div>
            </div>
          </div>
          <div ref={rightRef} className={styles.panWrap} data-side="right">
            <span className={styles.pan} />
            <div className={styles.panInner} style={{ transform: `rotate(${-angle}deg)` }}>
              <div className={styles.panChips}>{[0, 1, 2].filter((id) => placed[id] === "right").map((id) => chip(id))}</div>
            </div>
          </div>
          <span className={styles.pivot} />
        </div>
        <div className={styles.tray}>
          {[0, 1, 2].filter((id) => placed[id] === null).map((id) => chip(id))}
        </div>
        {ghost ? (
          <span className={styles.ghost} style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
            {WEIGHTS[ghost.id].label}
            <small>g</small>
          </span>
        ) : null}
      </div>
      <span className={styles.srOnly} aria-live="polite">
        {balanced ? "天平已平衡" : diff > 0 ? "左侧更重" : diff < 0 ? "右侧更重" : "托盘为空"}
      </span>
    </div>
  );
}
