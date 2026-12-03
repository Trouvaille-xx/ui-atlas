"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./rubber-band-scroll.module.css";

const ITEMS = [
  ["封面草图", "v03"],
  ["导航结构", "v07"],
  ["动效节拍", "v02"],
  ["颜色对照", "v05"],
  ["组件清单", "v09"],
  ["文案终稿", "v04"],
  ["交付检查", "v01"],
  ["上线复盘", "v08"],
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function RubberBandScroll({ params }: DemoProps) {
  const elasticity = clamp(Number(params.elasticity ?? 55), 0, 100);
  const overscroll = clamp(Number(params.overscroll ?? 55), 0, 100);

  const [y, setY] = useState(0);
  const [over, setOver] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [wheeling, setWheeling] = useState(false);
  const [size, setSize] = useState({ view: 160, content: 320 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const yRef = useRef(0);
  const overRef = useRef(0);
  const startRef = useRef({ y: 0, clientY: 0 });
  const wheelTimer = useRef(0);
  const reducedRef = useRef(false);

  const max = Math.max(0, size.content - size.view);
  const resist = 0.22 + overscroll * 0.006;
  const limitOver = Math.max(24, size.view * (0.18 + overscroll * 0.0022));
  const spring = 340 + (100 - elasticity) * 3;
  const ratio = size.content > 0 ? size.view / size.content : 1;

  const stateRef = useRef({ max, resist, limitOver });
  stateRef.current = { max, resist, limitOver };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (!root || !content) return;
    const measure = () => setSize({ view: root.clientHeight, content: content.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      const { max: limit, resist: resistance, limitOver: stretch } = stateRef.current;
      if (limit <= 0) return;
      event.preventDefault();
      const next = yRef.current + event.deltaY;
      if (next < 0) {
        yRef.current = 0;
        setY(0);
        if (!reducedRef.current) {
          const value = clamp(overRef.current - event.deltaY * resistance, 0, stretch);
          overRef.current = value;
          setOver(value);
        }
      } else if (next > limit) {
        yRef.current = limit;
        setY(limit);
        if (!reducedRef.current) {
          const value = clamp(overRef.current - event.deltaY * resistance, -stretch, 0);
          overRef.current = value;
          setOver(value);
        }
      } else {
        yRef.current = next;
        setY(next);
        overRef.current = 0;
        setOver(0);
      }
      window.clearTimeout(wheelTimer.current);
      setWheeling(true);
      wheelTimer.current = window.setTimeout(() => {
        setWheeling(false);
        overRef.current = 0;
        setOver(0);
      }, 160);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      node.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelTimer.current);
    };
  }, []);

  function put(nextY: number, nextOver: number) {
    yRef.current = clamp(nextY, 0, stateRef.current.max);
    overRef.current = nextOver;
    setY(yRef.current);
    setOver(nextOver);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = { y: yRef.current, clientY: event.clientY };
    setDragging(true);
    put(yRef.current, 0);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const { max: limit, resist: resistance, limitOver: stretch } = stateRef.current;
    const raw = startRef.current.y - (event.clientY - startRef.current.clientY);
    if (reducedRef.current) put(raw, 0);
    else if (raw < 0) put(0, clamp(-raw * resistance, 0, stretch));
    else if (raw > limit) put(limit, clamp((limit - raw) * resistance, -stretch, 0));
    else put(raw, 0);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
    put(yRef.current, 0);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const limit = stateRef.current.max;
    const step = event.key === "PageDown" || event.key === "PageUp" ? size.view * 0.8 : 44;
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "PageDown") next = yRef.current + step;
    else if (event.key === "ArrowUp" || event.key === "PageUp") next = yRef.current - step;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = limit;
    if (next === null) return;
    event.preventDefault();
    put(next, 0);
  }

  const stretch = 1 + (Math.abs(over) / Math.max(1, size.view)) * (0.35 + elasticity / 100);
  const thumbOffset = max > 0 ? (y / max) * ((1 - ratio) / ratio) * 100 : 0;

  return (
    <div
      ref={rootRef}
      className={styles.viewport}
      role="region"
      aria-label="弹性滚动列表"
      tabIndex={0}
      data-dragging={dragging} data-wheeling={wheeling}
      onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp} onKeyDown={handleKeyDown}
    >
      <div
        ref={contentRef}
        className={styles.content}
        style={{
          transform: `translate3d(0, ${over - y}px, 0) scaleY(${stretch})`,
          transformOrigin: over < 0 ? "bottom center" : "top center",
          transition: dragging || wheeling || reducedRef.current ? "none" : `transform ${spring}ms cubic-bezier(0.22, 1.15, 0.36, 1)`,
        }}
      >
        {ITEMS.map(([title, version], index) => (
          <div key={title} className={styles.row}>
            <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
            <span className={styles.title}>{title}</span>
            <span className={styles.meta}>{version}</span>
          </div>
        ))}
      </div>
      <span className={styles.scrollTrack} aria-hidden="true">
        <span className={styles.scrollThumb} style={{ blockSize: `${Math.max(12, ratio * 100)}%`, transform: `translate3d(0, ${thumbOffset}%, 0)` }} />
      </span>
    </div>
  );
}
