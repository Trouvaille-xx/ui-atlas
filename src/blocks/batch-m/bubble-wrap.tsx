"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./bubble-wrap.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function BubbleWrap({ params }: DemoProps) {
  const cols = clamp(Math.round(Number(params.cols ?? 6)), 4, 8);
  const rebound = clamp(Number(params.rebound ?? 55), 0, 100);
  const rows = cols;
  const count = cols * rows;
  const [popped, setPopped] = useState<boolean[]>(() => Array(count).fill(false));
  const [cursor, setCursor] = useState(0);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    setPopped(Array(count).fill(false));
    setCursor(0);
  }, [count]);

  const remaining = popped.filter((value) => !value).length;
  const canReset = remaining <= count * 0.4;

  function pop(index: number) {
    if (index < 0 || index >= count) return;
    setPopped((current) => {
      if (current[index]) return current;
      const next = current.slice();
      next[index] = true;
      return next;
    });
  }

  function indexAt(clientX: number, clientY: number) {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return -1;
    const col = clamp(Math.floor(((clientX - rect.left) / rect.width) * cols), 0, cols - 1);
    const row = clamp(Math.floor(((clientY - rect.top) / rect.height) * rows), 0, rows - 1);
    return row * cols + col;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    const index = indexAt(event.clientX, event.clientY);
    setCursor(index);
    pop(index);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    pop(indexAt(event.clientX, event.clientY));
  }

  function handlePointerUp() {
    dragging.current = false;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const col = cursor % cols;
      const row = Math.floor(cursor / cols);
      const nextCol = clamp(col + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0), 0, cols - 1);
      const nextRow = clamp(row + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0), 0, rows - 1);
      setCursor(nextRow * cols + nextCol);
      return;
    }
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      pop(cursor);
      return;
    }
    if (event.key === "Escape" || event.key === "r" || event.key === "R") {
      event.preventDefault();
      reset();
    }
  }

  function reset() {
    setPopped(Array(count).fill(false));
    setCursor(0);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>气泡膜</span>
        <div className={styles.tools}>
          <span className={styles.state} aria-live="polite">{`还剩 ${remaining} 个`}</span>
          {canReset ? <button type="button" className={styles.reset} onClick={reset}>重铺</button> : null}
        </div>
      </div>
      <div
        ref={gridRef}
        className={styles.grid}
        role="grid"
        tabIndex={0}
        aria-label="气泡膜：点击或拖过气泡按破，方向键移动后按空格"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`, "--rebound": rebound / 100 } as CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        {popped.map((isPopped, index) => (
          <span
            key={index}
            className={styles.bubble}
            data-popped={isPopped}
            data-cursor={index === cursor}
            role="gridcell"
            aria-label={isPopped ? "已按破" : "气泡"}
            aria-selected={index === cursor}
          >
            <span className={styles.shine} aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
