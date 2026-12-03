"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./drag-select.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Box = { x: number; y: number; w: number; h: number };

export default function DragSelect({ params }: DemoProps) {
  const cols = clamp(Math.round(Number(params.cols ?? 5)), 4, 8);
  const rows = clamp(Math.round(Number(params.rows ?? 3)), 3, 5);
  const count = cols * rows;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [marquee, setMarquee] = useState<Box | null>(null);
  const [cursor, setCursor] = useState(0);
  const [dragging, setDragging] = useState(false);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const tilesRef = useRef<Array<HTMLDivElement | null>>([]);
  const startRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const draggingRef = useRef(false);

  useEffect(() => {
    setSelected((previous) => {
      const next = new Set<number>();
      for (const index of previous) if (index < count) next.add(index);
      return next;
    });
    setCursor((value) => Math.min(value, count - 1));
  }, [count]);

  function point(event: React.PointerEvent<HTMLDivElement>) {
    const node = gridRef.current;
    if (!node) return { x: 0, y: 0 };
    const rect = node.getBoundingClientRect();
    return { x: clamp(event.clientX - rect.left, 0, rect.width), y: clamp(event.clientY - rect.top, 0, rect.height) };
  }

  function applyBox(box: Box) {
    const node = gridRef.current;
    if (!node) return;
    const grid = node.getBoundingClientRect();
    const left = grid.left + box.x;
    const top = grid.top + box.y;
    const right = left + box.w;
    const bottom = top + box.h;
    const next = new Set<number>();
    tilesRef.current.forEach((tile, index) => {
      if (!tile) return;
      const rect = tile.getBoundingClientRect();
      if (rect.left < right && rect.right > left && rect.top < bottom && rect.bottom > top) next.add(index);
    });
    setSelected(next);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const start = point(event);
    startRef.current = start;
    movedRef.current = false;
    draggingRef.current = true;
    setDragging(true);
    setMarquee({ x: start.x, y: start.y, w: 0, h: 0 });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    const current = point(event);
    const x = Math.min(startRef.current.x, current.x);
    const y = Math.min(startRef.current.y, current.y);
    const w = Math.abs(current.x - startRef.current.x);
    const h = Math.abs(current.y - startRef.current.y);
    if (!movedRef.current && (w > 3 || h > 3)) movedRef.current = true;
    setMarquee({ x, y, w, h });
    if (movedRef.current) applyBox({ x, y, w, h });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    setDragging(false);
    setMarquee(null);
    if (!movedRef.current) setSelected(new Set());
  }

  function clear() {
    setSelected(new Set());
    setMarquee(null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      clear();
      return;
    }
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setSelected((previous) => {
        const next = new Set(previous);
        if (next.has(cursor)) next.delete(cursor);
        else next.add(cursor);
        return next;
      });
      return;
    }
    const delta = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" ? -cols : event.key === "ArrowDown" ? cols : 0;
    if (!delta) return;
    event.preventDefault();
    setCursor((value) => clamp(value + delta, 0, count - 1));
  }

  return (
    <div className={styles.root}>
      <div
        ref={gridRef}
        className={styles.grid}
        role="listbox"
        aria-multiselectable="true"
        aria-label="框选方块"
        aria-activedescendant={`${uid}-tile-${cursor}`}
        tabIndex={0}
        data-dragging={dragging}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            id={`${uid}-tile-${index}`}
            ref={(node) => {
              tilesRef.current[index] = node;
            }}
            role="option"
            aria-selected={selected.has(index)}
            className={styles.tile}
            data-selected={selected.has(index)}
            data-cursor={cursor === index}
          >
            <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
            <span className={styles.bar} style={{ transform: `scaleX(${0.3 + ((index * 37) % 60) / 100})` }} />
          </div>
        ))}
        {marquee ? (
          <div
            className={styles.marquee}
            style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }}
            aria-hidden="true"
          />
        ) : null}
      </div>

      <div className={styles.foot}>
        <span className={styles.count} aria-live="polite">{`已选 ${String(selected.size).padStart(2, "0")} 个`}</span>
        <button type="button" className={styles.clear} onClick={clear}>
          清空
        </button>
      </div>
    </div>
  );
}
