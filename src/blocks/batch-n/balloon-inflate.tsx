"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./balloon-inflate.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Shard = { id: number; dx: number; dy: number; rot: number };

export default function BalloonInflate({ params }: DemoProps) {
  const rate = clamp(Number(params.rate ?? 55), 0, 100);
  const limit = clamp(Number(params.limit ?? 55), 0, 100);
  const threshold = 0.45 + (limit / 100) * 0.55;
  const growSpeed = 0.16 + (rate / 100) * 0.52;

  const [charge, setCharge] = useState(0.26);
  const [holding, setHolding] = useState(false);
  const [popped, setPopped] = useState(false);
  const [shards, setShards] = useState<Shard[]>([]);
  const chargeRef = useRef(0.26);
  const holdingRef = useRef(false);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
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

  function burst() {
    if (reducedRef.current) {
      setPopped(true);
      setCharge(0);
      chargeRef.current = 0;
      holdingRef.current = false;
      setHolding(false);
      timers.current.push(window.setTimeout(() => setPopped(false), 420));
      return;
    }
    const next: Shard[] = Array.from({ length: 10 }, (_, index) => ({
      id: Date.now() + index,
      dx: Math.cos((index / 10) * Math.PI * 2) * (34 + Math.random() * 42),
      dy: Math.sin((index / 10) * Math.PI * 2) * (26 + Math.random() * 40) - 16,
      rot: (Math.random() * 2 - 1) * 180,
    }));
    setShards(next);
    setPopped(true);
    chargeRef.current = 0;
    setCharge(0);
    holdingRef.current = false;
    setHolding(false);
    timers.current.push(window.setTimeout(() => setShards([]), 700));
    timers.current.push(window.setTimeout(() => setPopped(false), 620));
  }

  function loop(now: number) {
    const delta = Math.min(0.05, (now - (lastRef.current || now)) / 1000);
    lastRef.current = now;
    let next = chargeRef.current;
    if (holdingRef.current) next += growSpeed * delta;
    else next -= 0.28 * delta;
    if (next >= threshold) {
      chargeRef.current = threshold;
      setCharge(threshold);
      burst();
      return;
    }
    next = clamp(next, 0, 1);
    chargeRef.current = next;
    setCharge(next);
    rafRef.current = holdingRef.current || next > 0.002 ? requestAnimationFrame(loop) : 0;
  }

  function start() {
    if (popped || holdingRef.current) return;
    if (reducedRef.current) {
      setPopped(true);
      timers.current.push(window.setTimeout(() => setPopped(false), 420));
      return;
    }
    holdingRef.current = true;
    setHolding(true);
    lastRef.current = 0;
    if (!rafRef.current) rafRef.current = requestAnimationFrame(loop);
  }

  function stop() {
    holdingRef.current = false;
    setHolding(false);
    rafRef.current = rafRef.current || requestAnimationFrame(loop);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) start();
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    stop();
  }

  const scale = 0.42 + charge * 0.86;
  const tint = Math.round(88 - charge * 48);
  const progress = Math.min(1, charge / threshold);

  return (
    <div
      className={styles.root}
      role="button"
      tabIndex={0}
      aria-label="气球：按住打气，松手回缩，超过容量会爆"
      data-holding={holding}
      data-popped={popped}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        start();
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>BALLOON · INFLATE</span>
        <span>{popped ? "POP" : holding ? "PUMPING" : `${Math.round(progress * 100)}%`}</span>
      </div>
      <span className={styles.nozzle} aria-hidden="true"><span /></span>
      <div className={styles.balloonWrap} style={{ transform: `translate(-50%, -50%) scale(${scale})` }} aria-hidden="true">
        <span className={styles.balloon} style={{ background: `color-mix(in srgb, var(--accent) ${tint}%, var(--surface))` }}>
          <span className={styles.highlight} style={{ opacity: 0.35 + charge * 0.35 }} />
          <span className={styles.highlightSmall} />
        </span>
        <span className={styles.knot} />
      </div>
      {shards.map((shard) => (
        <span
          key={shard.id}
          className={styles.shard}
          aria-hidden="true"
          style={{ "--dx": `${shard.dx}px`, "--dy": `${shard.dy}px`, "--rot": `${shard.rot}deg` } as React.CSSProperties}
        />
      ))}
      <span className={styles.meter} aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
      <span className={styles.srOnly} aria-live="polite">
        {popped ? "气球爆了" : holding ? "正在充气" : charge > 0.02 ? "正在回缩" : "气已放完"}
      </span>
    </div>
  );
}
