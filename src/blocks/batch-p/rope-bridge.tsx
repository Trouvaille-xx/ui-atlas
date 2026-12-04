"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./rope-bridge.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const COUNT = 13;

type RopeNode = { x: number; y: number; vx: number; vy: number };

export default function RopeBridge({ params }: DemoProps) {
  const sagParam = clamp(Number(params.sag ?? 55), 0, 100);
  const dampParam = clamp(Number(params.damp ?? 55), 0, 100);
  const [nodes, setNodes] = useState<RopeNode[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<RopeNode[]>([]);
  const restRef = useRef<Array<{ x: number; y: number }>>([]);
  const dragIndex = useRef<number | null>(null);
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

  useEffect(() => {
    const { w, h } = size;
    if (!w || !h) return;
    const pad = w * 0.08;
    const sagPx = h * 0.06 + (sagParam / 100) * h * 0.34;
    restRef.current = Array.from({ length: COUNT }, (_, index) => {
      const t = index / (COUNT - 1);
      return { x: pad + t * (w - pad * 2), y: h * 0.26 + Math.sin(Math.PI * t) * sagPx };
    });
    nodesRef.current = restRef.current.map((item) => ({ ...item, vx: 0, vy: 0 }));
    setNodes(nodesRef.current.map((item) => ({ ...item })));
  }, [size.w, size.h, sagParam]);

  function loop() {
    cancelAnimationFrame(raf.current);
    const tick = () => {
      const list = nodesRef.current;
      const rest = restRef.current;
      const damp = 0.965 - (dampParam / 100) * 0.11;
      let active = false;
      for (let index = 1; index < COUNT - 1; index += 1) {
        if (dragIndex.current === index) continue;
        const node = list[index];
        node.vx += (rest[index].x - node.x) * 0.012 + ((list[index - 1].x + list[index + 1].x) / 2 - node.x) * 0.08;
        node.vy += (rest[index].y - node.y) * 0.012 + ((list[index - 1].y + list[index + 1].y) / 2 - node.y) * 0.08;
        node.vx *= damp;
        node.vy *= damp;
        node.x += node.vx;
        node.y += node.vy;
        if (Math.abs(node.vx) + Math.abs(node.vy) > 0.04) active = true;
      }
      list[0] = { ...rest[0], vx: 0, vy: 0 };
      list[COUNT - 1] = { ...rest[COUNT - 1], vx: 0, vy: 0 };
      setNodes(list.map((item) => ({ ...item })));
      if (active || dragIndex.current !== null) raf.current = requestAnimationFrame(tick);
      else raf.current = 0;
    };
    raf.current = requestAnimationFrame(tick);
  }

  function local(clientX: number, clientY: number) {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function handleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = local(event.clientX, event.clientY);
    let nearest = 1;
    let best = Infinity;
    nodesRef.current.forEach((node, index) => {
      const distance = Math.hypot(node.x - point.x, node.y - point.y);
      if (distance < best) { best = distance; nearest = index; }
    });
    if (nearest === 0 || nearest === COUNT - 1) nearest = 1;
    if (best > 60) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragIndex.current = nearest;
    nodesRef.current[nearest] = { x: point.x, y: point.y, vx: 0, vy: 0 };
    setNodes(nodesRef.current.map((item) => ({ ...item })));
    loop();
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragIndex.current === null) return;
    const point = local(event.clientX, event.clientY);
    const index = dragIndex.current;
    const node = nodesRef.current[index];
    const next = { x: point.x, y: clamp(point.y, 8, size.h - 8), vx: (point.x - node.x) * 0.3, vy: (point.y - node.y) * 0.3 };
    nodesRef.current[index] = { ...next, vx: next.vx, vy: next.vy };
    setNodes(nodesRef.current.map((item) => ({ ...item })));
    loop();
  }

  function handleUp() {
    if (dragIndex.current === null) return;
    dragIndex.current = null;
    if (reduced.current) {
      nodesRef.current = restRef.current.map((item) => ({ ...item, vx: 0, vy: 0 }));
      setNodes(nodesRef.current.map((item) => ({ ...item })));
      return;
    }
    loop();
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 14;
    const index = Math.floor(COUNT / 2);
    const node = nodesRef.current[index];
    if (!node) return;
    if (event.key === "ArrowUp") { event.preventDefault(); nodesRef.current[index] = { ...node, y: clamp(node.y - step, 8, size.h - 8) }; }
    else if (event.key === "ArrowDown") { event.preventDefault(); nodesRef.current[index] = { ...node, y: clamp(node.y + step, 8, size.h - 8) }; }
    else if (event.key === "ArrowLeft") { event.preventDefault(); nodesRef.current[index] = { ...node, x: clamp(node.x - step, 16, size.w - 16) }; }
    else if (event.key === "ArrowRight") { event.preventDefault(); nodesRef.current[index] = { ...node, x: clamp(node.x + step, 16, size.w - 16) }; }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); nodesRef.current = restRef.current.map((item) => ({ ...item, vx: 0, vy: 0 })); }
    else return;
    setNodes(nodesRef.current.map((item) => ({ ...item })));
    loop();
  }

  const segments = nodes.slice(1).map((node, index) => {
    const previous = nodes[index];
    if (!previous) return null;
    const dx = node.x - previous.x;
    const dy = node.y - previous.y;
    const length = Math.hypot(dx, dy);
    const restLength = restRef.current[index + 1] && restRef.current[index]
      ? Math.hypot(restRef.current[index + 1].x - restRef.current[index].x, restRef.current[index + 1].y - restRef.current[index].y)
      : length;
    return (
      <span
        key={index}
        className={styles.segment}
        style={{
          inlineSize: `${restLength}px`,
          transform: `translate3d(${previous.x}px, ${previous.y}px, 0) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}deg) scaleX(${(length / Math.max(1, restLength)).toFixed(3)})`,
        }}
        aria-hidden="true"
      />
    );
  });

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>绳索</span>
        <span className={styles.state} aria-live="polite">{dragIndex.current !== null ? "拉伸中" : "自然下垂"}</span>
      </div>
      <div
        className={styles.stage}
        ref={stage}
        role="slider"
        tabIndex={0}
        aria-label="绳索，按住绳身拖动或方向键拉出起伏"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(sagParam)}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onKeyDown={handleKey}
      >
        {segments}
        <span className={styles.anchor} style={{ transform: `translate3d(${nodes[0]?.x ?? 0}px, ${nodes[0]?.y ?? 0}px, 0) translate(-50%, -50%)` }} aria-hidden="true" />
        <span className={styles.anchor} style={{ transform: `translate3d(${nodes[COUNT - 1]?.x ?? 0}px, ${nodes[COUNT - 1]?.y ?? 0}px, 0) translate(-50%, -50%)` }} aria-hidden="true" />
      </div>
    </div>
  );
}
