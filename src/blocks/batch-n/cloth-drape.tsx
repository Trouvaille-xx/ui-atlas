"use client";
import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./cloth-drape.module.css";
const COLS = 11;
const ROWS = 7;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
type Node = { x: number; y: number; vx: number; vy: number; rx: number; ry: number };
export default function ClothDrape({ params }: DemoProps) {
  const stiff = clamp(Number(params.stiff ?? 55), 0, 100);
  const damp = clamp(Number(params.damp ?? 55), 0, 100);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<Node[]>([]);
  const sizeRef = useRef({ w: 360, h: 200 });
  const rafRef = useRef(0);
  const dragRef = useRef<number | null>(null);
  const movedRef = useRef(false);
  const reducedRef = useRef(false);
  const [nodes, setNodes] = useState<Node[]>([]);
  function build(w: number, h: number) {
    const pad = 16, top = 22, width = w - pad * 2, height = h - top - 16;
    const next: Node[] = [];
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const rx = pad + (col / (COLS - 1)) * width;
        const ry = top + (row / (ROWS - 1)) * height + Math.sin((col / (COLS - 1)) * Math.PI) * row * 1.4;
        next.push({ x: rx, y: ry, vx: 0, vy: 0, rx, ry });
      }
    }
    nodesRef.current = next;
    setNodes(next.map((node) => ({ ...node })));
  }
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onMotion = (event: MediaQueryListEvent) => { reducedRef.current = event.matches; };
    mq.addEventListener("change", onMotion);
    const measure = () => {
      const w = panel.clientWidth || 360, h = panel.clientHeight || 200;
      sizeRef.current = { w, h };
      if (dragRef.current === null) build(w, h);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", onMotion);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);
  function run() {
    cancelAnimationFrame(rafRef.current);
    const spring = 0.05 + (stiff / 100) * 0.17;
    const friction = 0.9 - (damp / 100) * 0.26;
    const tick = () => {
      const list = nodesRef.current;
      let energy = 0;
      for (let index = 0; index < list.length; index += 1) {
        const node = list[index];
        if (index < COLS) { node.x = node.rx; node.y = node.ry; node.vx = 0; node.vy = 0; continue; }
        if (dragRef.current === index) { node.vx = 0; node.vy = 0; continue; }
        let fx = (node.rx - node.x) * spring * 1.3;
        let fy = (node.ry - node.y) * spring * 1.3 + 0.22;
        for (const neighborIndex of [index - 1, index + 1, index - COLS, index + COLS]) {
          if (neighborIndex < COLS || neighborIndex >= list.length) continue;
          fx += (list[neighborIndex].x - node.x) * spring * 0.22;
          fy += (list[neighborIndex].y - node.y) * spring * 0.22;
        }
        node.vx = (node.vx + fx) * friction;
        node.vy = (node.vy + fy) * friction;
        node.x += node.vx;
        node.y += node.vy;
        energy += Math.abs(node.vx) + Math.abs(node.vy);
      }
      setNodes(list.map((node) => ({ ...node })));
      rafRef.current = dragRef.current !== null || energy > 0.8 ? requestAnimationFrame(tick) : 0;
    };
    rafRef.current = requestAnimationFrame(tick);
  }
  function pointAt(clientX: number, clientY: number) {
    const rect = panelRef.current?.getBoundingClientRect();
    return rect ? { x: clientX - rect.left, y: clientY - rect.top } : { x: 0, y: 0 };
  }
  function nearest(point: { x: number; y: number }) {
    let best = -1, distance = 34;
    nodesRef.current.forEach((node, index) => {
      if (index < COLS) return;
      const current = Math.hypot(node.x - point.x, node.y - point.y);
      if (current < distance) { distance = current; best = index; }
    });
    return best;
  }
  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = pointAt(event.clientX, event.clientY);
    const index = nearest(point);
    if (index < 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = index;
    movedRef.current = false;
    const node = nodesRef.current[index];
    node.x = point.x;
    node.y = point.y;
    setNodes(nodesRef.current.map((item) => ({ ...item })));
    run();
  }
  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const index = dragRef.current;
    if (index === null) return;
    const point = pointAt(event.clientX, event.clientY);
    const node = nodesRef.current[index];
    movedRef.current = movedRef.current || Math.hypot(node.x - point.x, node.y - point.y) > 3;
    node.x = point.x;
    node.y = point.y;
    setNodes(nodesRef.current.map((item) => ({ ...item })));
  }
  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const index = dragRef.current;
    if (index === null) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!movedRef.current && !reducedRef.current) {
      const node = nodesRef.current[index];
      node.x += 14;
      node.y += 4;
    }
    dragRef.current = null;
    if (reducedRef.current) {
      const panel = panelRef.current;
      if (panel) build(panel.clientWidth || 360, panel.clientHeight || 200);
    } else run();
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const index = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2);
      const node = nodesRef.current[index];
      node.x += 16;
      node.y += 4;
      setNodes(nodesRef.current.map((item) => ({ ...item })));
      if (reducedRef.current) {
        window.setTimeout(() => {
          const panel = panelRef.current;
          if (panel) build(panel.clientWidth || 360, panel.clientHeight || 200);
        }, 240);
      } else run();
    } else if (event.key === "Escape") {
      const panel = panelRef.current;
      if (panel) build(panel.clientWidth || 360, panel.clientHeight || 200);
    }
  }
  const width = sizeRef.current.w || 360, height = sizeRef.current.h || 200;
  const vertical = Array.from({ length: COLS }, (_, col) =>
    nodes.filter((_, index) => index % COLS === col).map((node, row) => `${row ? "L" : "M"}${node.x.toFixed(1)},${node.y.toFixed(1)}`).join(" "));
  const horizontal = Array.from({ length: ROWS }, (_, row) =>
    nodes.slice(row * COLS, row * COLS + COLS).map((node, col) => `${col ? "L" : "M"}${node.x.toFixed(1)},${node.y.toFixed(1)}`).join(" "));
  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>CLOTH · DRAPE</span>
        <span>{`${COLS} × ${ROWS}`}</span>
      </div>
      <div
        ref={panelRef} className={styles.panel} role="group" tabIndex={0}
        aria-label="垂布：拖动布点拉起褶皱，点按留一个凹陷，空格在中心点按，Esc 复位"
        onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} onKeyDown={handleKeyDown}
      >
        <span className={styles.rod} aria-hidden="true" />
        <svg className={styles.cloth} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          {vertical.map((path, index) => <path key={`v-${index}`} d={path} className={styles.vertical} />)}
          {horizontal.map((path, index) => <path key={`h-${index}`} d={path} className={styles.horizontal} />)}
        </svg>
      </div>
      <span className={styles.srOnly} aria-live="polite">{dragRef.current === null ? "布面静止" : "正在拉动布面"}</span>
    </div>
  );
}
