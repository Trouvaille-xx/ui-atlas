"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./pin-art.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function PinArt({ params }: DemoProps) {
  const density = clamp(Math.round(Number(params.density ?? 16)), 10, 24);
  const depth = clamp(Number(params.depth ?? 55), 0, 100);
  const cols = density;
  const rows = Math.round(density * 0.66);
  const count = cols * rows;

  const panelRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const levels = useRef<number[]>(Array(count).fill(0));
  const rafRef = useRef(0);
  const timerRef = useRef(0);
  const dragRef = useRef(false);
  const reducedRef = useRef(false);
  const [cursor, setCursor] = useState(Math.floor(count / 2));
  const [pressed, setPressed] = useState(false);
  const liftPx = 6 + depth * 0.12;

  useEffect(() => {
    levels.current = Array(count).fill(0);
    setCursor(Math.floor(count / 2));
    render();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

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
      window.clearTimeout(timerRef.current);
    };
  }, []);

  function render() {
    pinRefs.current.forEach((node, index) => {
      if (!node) return;
      const level = levels.current[index] || 0;
      node.style.transform = `translateY(${(-level * liftPx).toFixed(2)}px) scale(${(1 + level * 0.45).toFixed(3)})`;
      node.style.opacity = String(0.35 + level * 0.65);
    });
  }

  function pressAt(clientX: number, clientY: number) {
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerCol = (clientX - rect.left) / rect.width * cols;
    const centerRow = (clientY - rect.top) / rect.height * rows;
    const radius = Math.max(1.6, cols * 0.2);
    levels.current.forEach((_, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const distance = Math.hypot(col + 0.5 - centerCol, row + 0.5 - centerRow);
      if (distance > radius) return;
      const strength = (1 - distance / radius) * (0.5 + (depth / 100) * 0.7);
      if (strength > levels.current[index]) levels.current[index] = strength;
    });
    setCursor(clamp(Math.floor(centerRow) * cols + Math.floor(centerCol), 0, count - 1));
    render();
  }

  function release() {
    if (reducedRef.current) {
      levels.current = levels.current.map(() => 0);
      render();
      return;
    }
    cancelAnimationFrame(rafRef.current);
    const tick = () => {
      let max = 0;
      levels.current = levels.current.map((level) => {
        const next = level * 0.955;
        max = Math.max(max, next);
        return next < 0.006 ? 0 : next;
      });
      render();
      rafRef.current = max > 0.008 ? requestAnimationFrame(tick) : 0;
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function clear() {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    levels.current = levels.current.map(() => 0);
    setPressed(false);
    render();
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = true;
    setPressed(true);
    pressAt(event.clientX, event.clientY);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current) pressAt(event.clientX, event.clientY);
  }

  function handlePointerUp() {
    if (!dragRef.current) return;
    dragRef.current = false;
    setPressed(false);
    release();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      clear();
      return;
    }
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const rect = panelRef.current?.getBoundingClientRect();
      if (!rect) return;
      const col = cursor % cols;
      const row = Math.floor(cursor / cols);
      pressAt(rect.left + ((col + 0.5) / cols) * rect.width, rect.top + ((row + 0.5) / rows) * rect.height);
      setPressed(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setPressed(false);
        release();
      }, 180);
      return;
    }
    const col = cursor % cols;
    const row = Math.floor(cursor / cols);
    const nextCol = clamp(col + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0), 0, cols - 1);
    const nextRow = clamp(row + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0), 0, rows - 1);
    if (nextCol === col && nextRow === row) return;
    event.preventDefault();
    setCursor(nextRow * cols + nextCol);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>PIN · ART</span>
        <div className={styles.tools}>
          <span className={styles.state} aria-live="polite">{pressed ? "按出浮雕" : "平针板"}</span>
          <button type="button" className={styles.clear} onClick={clear}>清除</button>
        </div>
      </div>
      <div
        ref={panelRef}
        className={styles.panel}
        role="group"
        tabIndex={0}
        aria-label="针板：按住拖动按出浮雕，方向键移动后按空格，Esc 清除"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className={styles.cell} data-cursor={index === cursor} aria-hidden="true">
            <span ref={(node) => { pinRefs.current[index] = node; }} className={styles.pin} />
          </span>
        ))}
      </div>
    </div>
  );
}
