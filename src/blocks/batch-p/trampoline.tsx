"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./trampoline.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Trampoline({ params }: DemoProps) {
  const elastic = clamp(Number(params.elastic ?? 55), 0, 100);
  const weight = clamp(Number(params.weight ?? 55), 0, 100);
  const [ball, setBall] = useState({ y: 0.62, vy: 0 });
  const [sag, setSag] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef({ y: 0.62, vy: 0 });
  const sagRef = useRef(0);
  const dragging = useRef(false);
  const dragStart = useRef(0);
  const raf = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setSize({ w: node.offsetWidth, h: node.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function commit(nextBall: { y: number; vy: number }, nextSag: number) {
    ballRef.current = nextBall;
    sagRef.current = nextSag;
    setBall(nextBall);
    setSag(nextSag);
  }

  function loop() {
    cancelAnimationFrame(raf.current);
    if (reduced.current) {
      commit({ y: 0.62, vy: 0 }, 0);
      return;
    }
    const gravity = 0.00075 * (0.7 + (weight / 100) * 0.9);
    const bounce = 0.42 + (elastic / 100) * 0.5;
    const tick = () => {
      const current = ballRef.current;
      let sagValue = sagRef.current * 0.94;
      const netLine = 0.62 + sagValue * 0.1;
      const next = { y: current.y + current.vy, vy: current.vy + gravity };
      if (next.y >= netLine && next.vy > 0) {
        next.y = netLine;
        next.vy = -Math.abs(next.vy) * bounce;
        sagValue = clamp(sagValue + 0.26, 0, 1);
      }
      if (next.y < 0.03) { next.y = 0.03; next.vy = Math.abs(next.vy) * 0.4; }
      commit(next, sagValue);
      const active = Math.abs(next.vy) > 0.0006 || sagValue > 0.01 || Math.abs(next.y - 0.62) > 0.001;
      if (active) raf.current = requestAnimationFrame(tick);
      else raf.current = 0;
    };
    raf.current = requestAnimationFrame(tick);
  }

  function toss() {
    commit({ y: 0.12, vy: 0 }, 0);
    loop();
  }

  function launch() {
    const impulse = 0.008 + (sagRef.current || 0.4) * 0.034;
    commit({ y: Math.min(0.62, ballRef.current.y), vy: -impulse * (0.7 + elastic / 120) }, 0.35);
    loop();
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>蹦床</span>
        <button type="button" className={styles.toss} onClick={toss}>抛球</button>
      </div>
      <div
        className={styles.stage}
        ref={stage}
        role="slider"
        tabIndex={0}
        aria-label="蹦床，按住网面下拉再松手弹球"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(sag * 100)}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragging.current = true;
          dragStart.current = event.clientY;
          cancelAnimationFrame(raf.current);
        }}
        onPointerMove={(event) => {
          if (!dragging.current) return;
          const nextSag = clamp((event.clientY - dragStart.current) / 110, 0, 1);
          commit(ballRef.current, nextSag);
        }}
        onPointerUp={() => {
          if (!dragging.current) return;
          dragging.current = false;
          launch();
        }}
        onPointerCancel={() => { dragging.current = false; launch(); }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toss(); }
          else if (event.key === "ArrowDown") { event.preventDefault(); commit(ballRef.current, clamp(sagRef.current + 0.2, 0, 1)); }
          else if (event.key === "ArrowUp") { event.preventDefault(); launch(); }
        }}
      >
        <span className={styles.frame} aria-hidden="true" />
        <span
          className={styles.net}
          style={{ transform: `translateY(${sag * 12}px) scaleY(${1 - sag * 0.34})` }}
          aria-hidden="true"
        >
          <span className={styles.netLine} />
          <span className={styles.netLine} />
          <span className={styles.netLine} />
        </span>
        <span
          className={styles.ball}
          style={{ transform: `translate3d(-50%, ${ball.y * size.h - 10}px, 0)` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
