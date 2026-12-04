"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./elastic-grid.module.css";

const COLS = 11;
const ROWS = 7;
const COUNT = COLS * ROWS;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Point = { x: number; y: number };

export default function ElasticGrid({ params }: DemoProps) {
  const radiusParam = clamp(Number(params.radius ?? 55), 0, 100);
  const pushParam = clamp(Number(params.push ?? 55), 0, 100);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [pop, setPop] = useState<{ index: number; tick: number } | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const grid = useRef<HTMLDivElement | null>(null);
  const popTimer = useRef(0);
  const leaveTimer = useRef(0);

  const radius = 34 + radiusParam * 1.7;
  const push = 3 + pushParam * 0.24;

  useLayoutEffect(() => {
    const node = grid.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize({ width: rect.width, height: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => {
    window.clearTimeout(popTimer.current);
    window.clearTimeout(leaveTimer.current);
  }, []);

  function indexAt(x: number, y: number) {
    const col = clamp(Math.floor((x / (size.width || 1)) * COLS), 0, COLS - 1);
    const row = clamp(Math.floor((y / (size.height || 1)) * ROWS), 0, ROWS - 1);
    return row * COLS + col;
  }

  function local(clientX: number, clientY: number): Point {
    const rect = grid.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function bounce(index: number) {
    window.clearTimeout(popTimer.current);
    setPop({ index, tick: Date.now() });
    popTimer.current = window.setTimeout(() => setPop(null), 220);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    setPointer(local(event.clientX, event.clientY));
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = local(event.clientX, event.clientY);
    setPointer(point);
    bounce(indexAt(point.x, point.y));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") return;
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setPointer(null), 420);
  }

  function handleLeave() {
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
    setPointer(null);
  }

  function cellCenter(index: number): Point {
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    return {
      x: ((col + 0.5) / COLS) * (size.width || 1),
      y: ((row + 0.5) / ROWS) * (size.height || 1),
    };
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const current = focusIndex ?? Math.floor(COUNT / 2);
    let next = current;
    if (event.key === "ArrowRight") next = clamp(current + 1, 0, COUNT - 1);
    else if (event.key === "ArrowLeft") next = clamp(current - 1, 0, COUNT - 1);
    else if (event.key === "ArrowDown") next = clamp(current + COLS, 0, COUNT - 1);
    else if (event.key === "ArrowUp") next = clamp(current - COLS, 0, COUNT - 1);
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      bounce(current);
      return;
    } else return;
    event.preventDefault();
    setFocusIndex(next);
    setPointer(cellCenter(next));
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>网格</span>
        <span className={styles.state} aria-live="polite">
          {pop ? "弹一下" : pointer ? "被撑开" : "指针靠近试试"}
        </span>
      </div>
      <div
        ref={grid}
        className={styles.grid}
        role="grid"
        aria-label="弹性网格，方向键移动，回车弹一下"
        tabIndex={0}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handleLeave}
        onFocus={() => {
          if (focusIndex === null) {
            const center = Math.floor(COUNT / 2);
            setFocusIndex(center);
            setPointer(cellCenter(center));
          }
        }}
        onBlur={() => {
          setFocusIndex(null);
          setPointer(null);
        }}
        onKeyDown={handleKeyDown}
      >
        {Array.from({ length: COUNT }, (_, index) => {
          const center = cellCenter(index);
          let x = 0;
          let y = 0;
          let influence = 0;
          if (pointer && size.width > 0) {
            const dx = center.x - pointer.x;
            const dy = center.y - pointer.y;
            const distance = Math.hypot(dx, dy) || 1;
            influence = Math.max(0, 1 - distance / radius);
            x = (dx / distance) * influence * influence * push * 2.4;
            y = (dy / distance) * influence * influence * push * 2.4;
          }
          const popping = pop?.index === index;
          const scale = 1 + influence * -0.12 + (popping ? 0.55 : 0);
          return (
            <span
              key={index}
              className={styles.cell}
              data-focus={focusIndex === index}
              aria-hidden="true"
              style={{
                transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
