"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./drag-reorder.module.css";

const ITEMS = [
  { id: "brief", label: "需求梳理" },
  { id: "ia", label: "信息架构" },
  { id: "visual", label: "视觉稿" },
  { id: "motion", label: "交互稿" },
  { id: "ship", label: "上线检查" },
];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type DragState = { id: string; from: number; target: number; dy: number };
type Geometry = { tops: number[]; heights: number[] };

export default function DragReorder({ params }: DemoProps) {
  const spring = clamp(Number(params.spring ?? 55), 0, 100);
  const lift = clamp(Number(params.lift ?? 55), 0, 100);
  const [order, setOrder] = useState(() => ITEMS.map((item) => item.id));
  const [drag, setDrag] = useState<DragState | null>(null);
  const [settle, setSettle] = useState<{ id: string; delta: number } | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const rows = useRef<Record<string, HTMLLIElement | null>>({});
  const dragRef = useRef<DragState | null>(null);
  const geom = useRef<Geometry>({ tops: [], heights: [] });
  const startY = useRef(0);

  useEffect(() => {
    if (!settle) return;
    const frame = requestAnimationFrame(() => setSettle(null));
    return () => cancelAnimationFrame(frame);
  }, [settle]);

  const labelOf = (id: string) => ITEMS.find((item) => item.id === id)?.label ?? "";

  function measure() {
    const next: Geometry = { tops: [], heights: [] };
    for (const id of order) {
      const node = rows.current[id];
      next.tops.push(node?.offsetTop ?? 0);
      next.heights.push(node?.offsetHeight ?? 0);
    }
    geom.current = next;
  }

  function nearestTarget(dy: number, from: number) {
    const { tops, heights } = geom.current;
    const center = (tops[from] ?? 0) + (heights[from] ?? 0) / 2 + dy;
    let target = from;
    let best = Infinity;
    tops.forEach((top, index) => {
      const distance = Math.abs(center - (top + heights[index] / 2));
      if (distance < best) { best = distance; target = index; }
    });
    return target;
  }

  function commit() {
    const current = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!current) return;
    if (current.target === current.from) { setLive(""); return; }
    const nextOrder = [...order];
    const [moved] = nextOrder.splice(current.from, 1);
    nextOrder.splice(current.target, 0, moved);
    const { tops } = geom.current;
    setOrder(nextOrder);
    setSettle({
      id: current.id,
      delta: (tops[current.from] ?? 0) + current.dy - (tops[current.target] ?? 0),
    });
    setLive(`${labelOf(current.id)} 移到第 ${current.target + 1} 位`);
  }

  function moveBy(id: string, step: number) {
    const from = order.indexOf(id);
    const to = clamp(from + step, 0, order.length - 1);
    if (to === from) return;
    const { tops } = geom.current;
    const nextOrder = [...order];
    const [moved] = nextOrder.splice(from, 1);
    nextOrder.splice(to, 0, moved);
    setOrder(nextOrder);
    setSettle({ id, delta: (tops[from] ?? 0) - (tops[to] ?? 0) });
    setLive(`${labelOf(id)} 移到第 ${to + 1} 位`);
    requestAnimationFrame(() => rows.current[id]?.focus());
  }

  function handlePointerDown(event: PointerEvent<HTMLLIElement>, index: number) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const id = order[index];
    const node = rows.current[id];
    if (!node) return;
    measure();
    startY.current = event.clientY;
    node.setPointerCapture(event.pointerId);
    const next: DragState = { id, from: index, target: index, dy: 0 };
    dragRef.current = next;
    setDrag(next);
    setHeld(null);
    setLive("");
    event.preventDefault();
  }

  function handlePointerMove(event: PointerEvent<HTMLLIElement>) {
    const current = dragRef.current;
    if (!current) return;
    const dy = event.clientY - startY.current;
    const next = { ...current, dy, target: nearestTarget(dy, current.from) };
    dragRef.current = next;
    setDrag(next);
  }

  function cancelDrag() {
    dragRef.current = null;
    setDrag(null);
    setLive("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>, id: string) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const next = held === id ? null : id;
      setHeld(next);
      setLive(next ? `${labelOf(id)} 已拿起，上下键移动` : "");
      return;
    }
    if (held !== id) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      measure();
      moveBy(id, event.key === "ArrowUp" ? -1 : 1);
    } else if (event.key === "Escape") {
      setHeld(null);
      setLive("");
    }
  }

  const listStyle = { "--row-dur": `${140 + spring * 1.7}ms`, "--row-ease": spring < 30 ? "cubic-bezier(0.2, 0.8, 0.3, 1)" : "cubic-bezier(0.18, 1.5, 0.3, 1)" } as CSSProperties;
  let indicator: number | null = null;
  if (drag && drag.target !== drag.from) {
    const { tops, heights } = geom.current;
    indicator = drag.target < drag.from ? (tops[drag.target] ?? 0) : (tops[drag.target] ?? 0) + (heights[drag.target] ?? 0);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>顺序</span>
        <span className={styles.live} aria-live="polite">{live || `${ITEMS.length} 项`}</span>
      </div>
      <ul className={styles.list} style={listStyle} aria-label="可拖动排序的清单">
        {order.map((id, index) => {
          const isDragging = drag?.id === id;
          const from = drag?.from ?? -1;
          const height = geom.current.heights[from] ?? 0;
          let shift = 0;
          if (drag && !isDragging) {
            if (from < drag.target && index > from && index <= drag.target) shift = -height;
            else if (from > drag.target && index >= drag.target && index < from) shift = height;
          }
          const offset = isDragging ? (drag?.dy ?? 0) : shift + (settle?.id === id ? settle.delta : 0);
          const scale = isDragging ? 1 + (lift / 100) * 0.045 : 1;
          return (
            <li key={id} ref={(node) => { rows.current[id] = node; }} className={styles.row}
              data-dragging={isDragging} data-held={held === id} tabIndex={0}
              aria-label={`${labelOf(id)}，第 ${index + 1} 位`}
              style={{ transform: `translate3d(0, ${offset}px, 0) scale(${scale})` }}
              onPointerDown={(event) => handlePointerDown(event, index)} onPointerMove={handlePointerMove}
              onPointerUp={commit} onPointerCancel={cancelDrag} onKeyDown={(event) => handleKeyDown(event, id)}>
              <span className={styles.grip} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
                  <path d="M8 8h8M8 12h8M8 16h8" />
                </svg>
              </span>
              <span className={styles.label}>{labelOf(id)}</span>
              <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
            </li>
          );
        })}
        {indicator !== null ? (
          <span className={styles.indicator} aria-hidden="true" style={{ transform: `translateY(${indicator}px)` }} />
        ) : null}
      </ul>
    </div>
  );
}
