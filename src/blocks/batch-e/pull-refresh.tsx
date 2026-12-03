"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./pull-refresh.module.css";

const ROWS = [
  { title: "设计评审", meta: "10:30" },
  { title: "周报草稿", meta: "昨天" },
  { title: "权限申请", meta: "周二" },
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function PullRefresh({ params }: DemoProps) {
  const threshold = clamp(Number(params.threshold ?? 55), 0, 100);
  const tension = clamp(Number(params.tension ?? 55), 0, 100);
  const thresholdPx = 30 + threshold * 0.5;
  const limit = thresholdPx + 80 + (100 - tension) * 0.8;
  const rebound = 620 - tension * 3.5;

  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const pullRef = useRef(0);
  const startY = useRef(0);
  const timer = useRef(0);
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
      window.clearTimeout(timer.current);
    };
  }, []);

  function settle(next: number) {
    pullRef.current = next;
    setPull(next);
  }

  function startRefresh() {
    setLoading(true);
    settle(46);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      settle(0);
    }, 900);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (loading || pullRef.current > 0) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startY.current = event.clientY;
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const raw = Math.max(0, event.clientY - startY.current);
    settle(Math.min(limit, (raw * limit) / (raw + limit)));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    if (pullRef.current >= thresholdPx) startRefresh();
    else settle(0);
  }

  function cancelDrag() {
    setDragging(false);
    settle(0);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if ((event.key === " " || event.key === "Enter") && !loading) {
      event.preventDefault();
      startRefresh();
    }
  }

  const progress = Math.min(1, pull / thresholdPx);
  const rotate = 45 + progress * 180;
  const stretch = 1 + (pull / limit) * 0.08;

  return (
    <div
      className={styles.root}
      role="region"
      aria-label="下拉刷新列表"
      tabIndex={0}
      aria-busy={loading}
      data-dragging={dragging}
      data-loading={loading}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={cancelDrag}
      onKeyDown={handleKeyDown}
    >
      <header className={styles.head}>
        <span>收件箱</span>
        <span
          className={styles.badge}
          data-ready={loading || progress >= 1}
          aria-hidden="true"
          style={{ transform: `scale(${1 + progress * 0.15})` }}
        >
          <span
            className={loading ? styles.spinner : styles.arrow}
            style={{ transform: loading ? undefined : `rotate(${rotate}deg)` }}
          />
        </span>
        <span>{`${String(ROWS.length).padStart(2, "0")} ITEMS`}</span>
      </header>

      <div
        className={styles.list}
        style={{
          transform: `translate3d(0, ${pull}px, 0) scaleY(${stretch})`,
          transition: dragging || reducedRef.current ? "none" : `transform ${rebound}ms cubic-bezier(0.22, 1.2, 0.36, 1)`,
          transformOrigin: "top center",
        }}
      >
        {ROWS.map((row) => (
          <div key={row.title} className={styles.row}>
            <span className={styles.rowTitle}>{row.title}</span>
            <span className={styles.rowMeta}>{row.meta}</span>
          </div>
        ))}
      </div>

      <span className={styles.srOnly} aria-live="polite">
        {loading ? "正在刷新" : ""}
      </span>
    </div>
  );
}
