"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./split-resize.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function SplitResize({ params }: DemoProps) {
  const min = clamp(Number(params.min ?? 55), 0, 100);
  const spring = clamp(Number(params.spring ?? 55), 0, 100);
  const minRatio = 12 + min * 0.28;
  const duration = 180 + (100 - spring) * 3;
  const amplitude = 2 + spring * 0.05;

  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [bounce, setBounce] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const splitRef = useRef(50);

  function put(next: number) {
    splitRef.current = next;
    setSplit(next);
  }

  useEffect(() => {
    put(clamp(splitRef.current, minRatio, 100 - minRatio));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minRatio]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const node = rootRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const raw = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    if (raw < minRatio) put(minRatio - (minRatio - raw) * 0.35);
    else if (raw > 100 - minRatio) put(100 - minRatio + (raw - (100 - minRatio)) * 0.35);
    else put(raw);
  }

  function settle() {
    if (!dragging) return;
    setDragging(false);
    put(clamp(splitRef.current, minRatio, 100 - minRatio));
    setBounce((value) => value + 1);
  }

  function reset() {
    put(50);
    setBounce((value) => value + 1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const step = event.key === "ArrowLeft" ? -2 : 2;
      put(clamp(splitRef.current + step, minRatio, 100 - minRatio));
    } else if (event.key === "Home") {
      event.preventDefault();
      put(minRatio);
    } else if (event.key === "End") {
      event.preventDefault();
      put(100 - minRatio);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      reset();
    }
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.hud} aria-hidden="true">
        <span>SPLIT · RESIZE</span>
        <span>{`${Math.round(split)} / ${100 - Math.round(split)}`}</span>
      </div>

      <div
        className={styles.panes}
        data-bounce={bounce === 0 ? "0" : bounce % 2 === 1 ? "1" : "2"}
        style={{ "--split": `${split}%`, "--settle": `${duration}ms`, "--amp": `${amplitude}px` } as React.CSSProperties}
      >
        <section className={styles.left} aria-label="列表栏">
          <span className={styles.mono}>LIST</span>
          <h3 className={styles.title}>导航</h3>
          <ul className={styles.rows}>
            {["概览", "组件", "动效", "交付"].map((label, index) => (
              <li key={label} data-active={index === 0}>
                <span className={styles.point} aria-hidden="true" />
                {label}
                <span className={styles.count}>{String(index + 3).padStart(2, "0")}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.right} aria-label="详情栏">
          <span className={styles.mono}>DETAIL</span>
          <h3 className={styles.title}>组件清单</h3>
          <div className={styles.lines} aria-hidden="true">
            <span style={{ inlineSize: "88%" }} />
            <span style={{ inlineSize: "72%" }} />
            <span style={{ inlineSize: "94%" }} />
            <span style={{ inlineSize: "56%" }} />
          </div>
          <span className={styles.stat}>24 / 36</span>
        </section>

        <div
          className={styles.divider}
          role="separator"
          tabIndex={0}
          aria-label="调整分栏宽度"
          aria-orientation="vertical"
          aria-valuemin={Math.round(minRatio)}
          aria-valuemax={Math.round(100 - minRatio)}
          aria-valuenow={Math.round(split)}
          data-dragging={dragging}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={settle}
          onPointerCancel={settle}
          onDoubleClick={reset}
          onKeyDown={handleKeyDown}
        >
          <span className={styles.line} aria-hidden="true" />
          <span className={styles.grip} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
