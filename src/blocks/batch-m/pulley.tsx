"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./pulley.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Pulley({ params }: DemoProps) {
  const weight = clamp(Number(params.weight ?? 55), 0, 100);
  const ratio = clamp(Number(params.ratio ?? 55), 0, 100);
  const [lift, setLift] = useState(0);
  const [dragging, setDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const liftRef = useRef(0);
  const velocity = useRef(0);
  const rafRef = useRef(0);
  const dragRef = useRef({ y: 0, lift: 0, height: 200 });
  const reducedRef = useRef(false);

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

  function put(next: number) {
    liftRef.current = next;
    setLift(next);
  }

  function release() {
    cancelAnimationFrame(rafRef.current);
    if (reducedRef.current) {
      velocity.current = 0;
      put(0);
      return;
    }
    const pull = (0.006 + (weight / 100) * 0.012) / (0.6 + (ratio / 100) * 0.8);
    velocity.current = 0.004;
    const tick = () => {
      velocity.current += pull;
      let next = liftRef.current - velocity.current;
      if (next <= 0) {
        next = 0;
        velocity.current = -velocity.current * 0.32;
        if (Math.abs(velocity.current) < 0.012) {
          put(0);
          rafRef.current = 0;
          return;
        }
      }
      put(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { y: event.clientY, lift: liftRef.current, height: panelRef.current?.clientHeight || 200 };
    velocity.current = 0;
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const dy = (event.clientY - dragRef.current.y) / (dragRef.current.height * 0.42);
    put(clamp(dragRef.current.lift + dy, 0, 1));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
    release();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      put(clamp(liftRef.current + 0.1, 0, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      put(clamp(liftRef.current - 0.1, 0, 1));
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      release();
    } else if (event.key === "Escape") {
      put(0);
    }
  }

  const weightTop = 67 - lift * 30;
  const handleTop = 34 + lift * 30;
  const ropeTop = 18;

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>PULLEY</span>
        <span>{`LIFT ${Math.round(lift * 100)}`}</span>
      </div>
      <div
        ref={panelRef}
        className={styles.panel}
        role="group"
        tabIndex={0}
        aria-label="滑轮：向下拖动绳端提起重物，松手重物下落"
        data-dragging={dragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <span className={styles.floor} aria-hidden="true" />
        <span className={styles.pulley} aria-hidden="true"><span /></span>
        <span className={styles.rope} aria-hidden="true" style={{ insetInlineStart: "calc(50% - 1.35rem)", insetBlockStart: `${ropeTop}%`, blockSize: `${weightTop - ropeTop}%` }} />
        <span className={styles.rope} aria-hidden="true" style={{ insetInlineStart: "calc(50% + 1.35rem)", insetBlockStart: `${ropeTop}%`, blockSize: `${handleTop - ropeTop}%` }} />
        <span className={styles.weight} aria-hidden="true" style={{ insetBlockStart: `${weightTop}%`, insetInlineStart: "calc(50% - 1.35rem)" }}>
          <span className={styles.weightLabel}>{`${Math.max(1, Math.round(weight / 10))} KG`}</span>
        </span>
        <span className={styles.handle} aria-hidden="true" style={{ insetBlockStart: `${handleTop}%`, insetInlineStart: "calc(50% + 1.35rem)" }}>
          <span />
        </span>
      </div>
      <span className={styles.srOnly} aria-live="polite">{lift > 0.02 ? "重物升起" : "重物落回"}</span>
    </div>
  );
}
