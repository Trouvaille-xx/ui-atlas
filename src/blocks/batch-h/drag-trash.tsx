"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./drag-trash.module.css";
const INITIAL = [
  { id: "a", label: "临时草稿", meta: "今天" },
  { id: "b", label: "重复文件", meta: "重复" },
  { id: "c", label: "过期通知", meta: "已过期" },
  { id: "d", label: "废弃图标", meta: "草稿" },
];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const labelOf = (id: string) => INITIAL.find((row) => row.id === id)?.label ?? "";
type DragState = { id: string; dx: number; dy: number; over: boolean; left: number; top: number; width: number; height: number };
type Flying = { id: string; dx: number; dy: number };
export default function DragTrash({ params }: DemoProps) {
  const magnet = clamp(Number(params.magnet ?? 55), 0, 100);
  const snap = clamp(Number(params.snap ?? 55), 0, 100);
  const [rows, setRows] = useState(INITIAL);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [flying, setFlying] = useState<Flying | null>(null);
  const [count, setCount] = useState(0);
  const [live, setLive] = useState("");
  const [sink, setSink] = useState(false);
  const trash = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const startRef = useRef({ x: 0, y: 0 });
  const timers = useRef<number[]>([]);
  const reduced = useRef(false);
  const range = 48 + magnet * 1.1;
  const dropRadius = range * (0.42 + snap * 0.004);
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);
  function trashCenter() {
    const rect = trash.current?.getBoundingClientRect();
    return rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
  }
  function near(clientX: number, clientY: number) {
    const center = trashCenter();
    return center ? Math.hypot(clientX - center.x, clientY - center.y) : Infinity;
  }
  function pulseSink() {
    setSink(true);
    timers.current.push(window.setTimeout(() => setSink(false), 220));
  }
  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = { x: event.clientX, y: event.clientY };
    const next = { id, dx: 0, dy: 0, over: false, left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    dragRef.current = next;
    setDrag(next);
    setLive("");
    event.preventDefault();
  }
  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const current = dragRef.current;
    if (!current) return;
    const next = { ...current, dx: event.clientX - startRef.current.x, dy: event.clientY - startRef.current.y, over: near(event.clientX, event.clientY) < range };
    dragRef.current = next;
    setDrag(next);
  }
  function deleteInstant(id: string) {
    setRows((current) => current.filter((row) => row.id !== id));
    setCount((value) => value + 1);
    setLive(`${labelOf(id)} 已删除`);
    pulseSink();
  }
  function deleteWithFly(current: DragState) {
    const center = trashCenter();
    setLive(`${labelOf(current.id)} 已删除`);
    pulseSink();
    if (reduced.current || !center) {
      deleteInstant(current.id);
      return;
    }
    setFlying({ id: current.id, dx: center.x - (current.left + current.width / 2), dy: center.y - (current.top + current.height / 2) });
    timers.current.push(
      window.setTimeout(() => {
        setRows((rowsState) => rowsState.filter((row) => row.id !== current.id));
        setFlying(null);
        setCount((value) => value + 1);
      }, 280),
    );
  }
  function finish(event: PointerEvent<HTMLButtonElement>) {
    const current = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!current) return;
    if (near(event.clientX, event.clientY) < dropRadius) deleteWithFly(current);
    else setLive("放回列表");
  }
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    event.preventDefault();
    deleteInstant(id);
  }
  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>清理</span>
        <span className={styles.state}>{`已清理 ${count} 项`}</span>
      </div>
      <div className={styles.stage}>
        <div className={styles.list}>
          {rows.map((row) => {
            const isDragging = drag?.id === row.id;
            const isFlying = flying?.id === row.id;
            let style: CSSProperties = {};
            if (isFlying && flying) style = { transform: `translate3d(${flying.dx}px, ${flying.dy}px, 0) scale(0.2)`, opacity: 0, zIndex: 4 };
            else if (isDragging && drag) style = { transform: `translate3d(${drag.dx}px, ${drag.dy}px, 0) scale(1.02)`, zIndex: 3, transition: "none" };
            return (
              <div key={row.id} className={styles.slot}>
                {isDragging || isFlying ? <span className={styles.placeholder} aria-hidden="true" /> : null}
                <button
                  type="button" className={styles.row} data-dragging={isDragging}
                  aria-label={`${row.label}，拖动到垃圾桶或按 Delete 删除`} style={style}
                  onPointerDown={(event) => handlePointerDown(event, row.id)} onPointerMove={handlePointerMove}
                  onPointerUp={finish} onPointerCancel={finish} onKeyDown={(event) => handleKeyDown(event, row.id)}
                >
                  <span className={styles.dot} aria-hidden="true" />
                  <span className={styles.label}>{row.label}</span>
                  <span className={styles.meta}>{row.meta}</span>
                </button>
              </div>
            );
          })}
          {rows.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyTitle}>已清空</span>
              <button type="button" className={styles.reset} onClick={() => { setRows(INITIAL); setCount(0); setLive("已重置"); }}>重新开始</button>
            </div>
          ) : null}
        </div>
        <div className={styles.trash} data-open={drag?.over === true} data-sink={sink} aria-hidden="true" ref={trash}>
          <span className={styles.ring} />
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <g className={styles.lid}>
              <path d="M4 7h16" />
              <path d="M9.2 4h5.6l.7 3H8.5l.7-3Z" />
            </g>
            <g className={styles.body}>
              <path d="M6.5 8 7.4 19a1.2 1.2 0 0 0 1.2 1.1h6.8A1.2 1.2 0 0 0 16.6 19L17.5 8" />
              <path d="M10 11v6M14 11v6" />
            </g>
          </svg>
        </div>
      </div>
      <span className={styles.srOnly} aria-live="polite">{live}</span>
    </div>
  );
}
