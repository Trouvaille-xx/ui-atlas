"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./cork-pop.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function CorkPop({ params }: DemoProps) {
  const grip = clamp(Number(params.grip ?? 55), 0, 100);
  const fizz = clamp(Number(params.fizz ?? 55), 0, 100);
  const threshold = 0.55 + (grip / 100) * 0.35;
  const [pull, setPull] = useState(0.1);
  const [holding, setHolding] = useState(false);
  const [popped, setPopped] = useState(false);
  const [mist, setMist] = useState(false);
  const pullRef = useRef(0.1);
  const dragRef = useRef({ y: 0, pull: 0.1, height: 220 });
  const rafRef = useRef(0);
  const timers = useRef<number[]>([]);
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
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function put(next: number) {
    pullRef.current = next;
    setPull(next);
  }

  function pop() {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    put(0);
    setHolding(false);
    setPopped(true);
    setMist(true);
    timers.current.push(window.setTimeout(() => setMist(false), 900));
    timers.current.push(window.setTimeout(() => {
      setPopped(false);
      put(0.12);
    }, 820));
  }

  function reinsert() {
    cancelAnimationFrame(rafRef.current);
    if (reducedRef.current) {
      put(0.1);
      return;
    }
    const tick = () => {
      const next = pullRef.current - 0.055;
      if (next <= 0.1) {
        put(0.1);
        rafRef.current = 0;
        return;
      }
      put(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (popped) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    dragRef.current = { y: event.clientY, pull: pullRef.current, height: event.currentTarget.clientHeight || 220 };
    setHolding(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!holding) return;
    const resist = 1 - (grip / 100) * 0.35;
    const dy = (dragRef.current.y - event.clientY) / (dragRef.current.height * 0.28);
    const next = clamp(dragRef.current.pull + dy * resist, 0, 1);
    put(next);
    if (next >= threshold) pop();
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!holding) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setHolding(false);
    if (!popped) reinsert();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = clamp(pullRef.current + 0.1, 0, 1);
      put(next);
      if (next >= threshold) pop();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      put(clamp(pullRef.current - 0.1, 0.1, 1));
    } else if (event.key === " ") {
      event.preventDefault();
      if (!popped) reinsert();
    } else if (event.key === "Escape") {
      put(0.1);
      setPopped(false);
    }
  }

  const mistCount = Math.round(3 + (fizz / 100) * 8);

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>CORK · POP</span>
        <span>{popped ? "POP!" : `${Math.round(pull * 100)}%`}</span>
      </div>
      <div
        className={styles.panel}
        role="button"
        tabIndex={0}
        aria-label="瓶塞：按住向上拖动，越到临界越紧，拔开后自动插回"
        data-holding={holding}
        data-tension={pull > 0.5 && !popped}
        data-popped={popped}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.bottle}>
          <span className={styles.neck} aria-hidden="true" />
          <span className={styles.lip} aria-hidden="true" />
          <span className={styles.glass} aria-hidden="true" />
          <span className={styles.liquid} aria-hidden="true" />
          <span className={styles.label} aria-hidden="true">NO. 01</span>
          <span className={styles.cork} aria-hidden="true" style={{ transform: `translate(-50%, ${-pull * 32}px) rotate(${pull * 7}deg)` }} />
        </div>
        {mist ? (
          <span className={styles.mist} aria-hidden="true">
            {Array.from({ length: mistCount }, (_, index) => (
              <span key={index} style={{ "--i": index, "--count": mistCount } as React.CSSProperties} />
            ))}
          </span>
        ) : null}
        <span className={styles.srOnly} aria-live="polite">{popped ? "瓶塞弹出了" : holding ? "正在拔塞" : "瓶塞塞着"}</span>
      </div>
    </div>
  );
}
