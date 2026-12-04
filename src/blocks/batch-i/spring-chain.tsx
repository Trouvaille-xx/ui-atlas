"use client";
import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./spring-chain.module.css";
const COUNT = 12;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
type Point = { x: number; y: number };
function restOf(width: number, height: number) {
  const anchor = { x: width * 0.16, y: height * 0.5 };
  const spacing = Math.min(width * 0.68, 380) / (COUNT - 1);
  return { points: Array.from({ length: COUNT }, (_, i) => ({ x: anchor.x + i * spacing, y: anchor.y })) };
}
export default function SpringChain({ params }: DemoProps) {
  const stiffness = clamp(Number(params.stiffness ?? 55), 0, 100);
  const damping = clamp(Number(params.damping ?? 55), 0, 100);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<Point[]>([]);
  const velRef = useRef<Point[]>(Array.from({ length: COUNT }, () => ({ x: 0, y: 0 })));
  const geomRef = useRef({ spacing: 24 });
  const rafRef = useRef(0);
  const dragRef = useRef(false);
  const reducedRef = useRef(false);
  const [nodes, setNodes] = useState<Point[]>(() => restOf(360, 180).points);
  const [dragging, setDragging] = useState(false);
  const springRef = useRef(0);
  const dampRef = useRef(0);
  springRef.current = 0.03 + stiffness * 0.0026;
  dampRef.current = 0.9 - damping * 0.0026;
  function paint(next: Point[]) {
    nodesRef.current = next;
    setNodes(next.map((point) => ({ ...point })));
  }
  function reset() {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    const root = rootRef.current;
    const rest = restOf(root?.clientWidth || 360, root?.clientHeight || 180);
    geomRef.current = { spacing: Math.min((root?.clientWidth || 360) * 0.68, 380) / (COUNT - 1) };
    velRef.current = Array.from({ length: COUNT }, () => ({ x: 0, y: 0 }));
    paint(rest.points);
  }
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onMotion = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onMotion);
    const measure = () => {
      if (dragRef.current) return;
      const rest = restOf(root.clientWidth, root.clientHeight);
      geomRef.current = { spacing: Math.min(root.clientWidth * 0.68, 380) / (COUNT - 1) };
      velRef.current = Array.from({ length: COUNT }, () => ({ x: 0, y: 0 }));
      paint(rest.points);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", onMotion);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);
  function loop() {
    const root = rootRef.current;
    const width = root?.clientWidth || 360, height = root?.clientHeight || 180;
    const points = nodesRef.current;
    const velocities = velRef.current;
    let energy = 0, strain = 0;
    for (let i = 1; i < COUNT; i += 1) {
      const previous = points[i - 1];
      const current = points[i];
      const velocity = velocities[i];
      const dx = previous.x - current.x;
      const dy = previous.y - current.y;
      const distance = Math.hypot(dx, dy) || 1;
      const stretch = distance - geomRef.current.spacing;
      strain += Math.abs(stretch);
      velocity.x += (dx / distance) * stretch * springRef.current + (points[0].x + geomRef.current.spacing * i - current.x) * 0.004;
      velocity.y += (dy / distance) * stretch * springRef.current + (points[0].y - current.y) * 0.02;
      if (dragRef.current && i === COUNT - 1) continue;
      velocity.x *= dampRef.current;
      velocity.y *= dampRef.current;
      current.x = clamp(current.x + velocity.x, 6, width - 6);
      current.y = clamp(current.y + velocity.y, 6, height - 6);
      energy += Math.abs(velocity.x) + Math.abs(velocity.y);
    }
    setNodes(points.map((point) => ({ ...point })));
    rafRef.current = !dragRef.current && energy < 0.4 && strain < 1.1 ? 0 : requestAnimationFrame(loop);
  }
  function start() {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(loop);
  }
  function localPoint(clientX: number, clientY: number) {
    const rect = rootRef.current?.getBoundingClientRect();
    return rect ? { x: clientX - rect.left, y: clientY - rect.top } : { x: 0, y: 0 };
  }
  function lineTo(target: Point) {
    const origin = nodesRef.current[0];
    paint(Array.from({ length: COUNT }, (_, index) => {
      const ratio = index / (COUNT - 1);
      return { x: origin.x + (target.x - origin.x) * ratio, y: origin.y + (target.y - origin.y) * ratio };
    }));
  }
  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const point = localPoint(event.clientX, event.clientY);
    const last = nodesRef.current[COUNT - 1];
    const distance = Math.hypot(point.x - last.x, point.y - last.y) || 1;
    if (distance < 36) {
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = true;
      setDragging(true);
      start();
      return;
    }
    if (reducedRef.current) return;
    velRef.current[COUNT - 1] = { x: ((point.x - last.x) / distance) * 8, y: ((point.y - last.y) / distance) * 8 - 2 };
    start();
  }
  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const point = localPoint(event.clientX, event.clientY);
    if (reducedRef.current) {
      lineTo(point);
      return;
    }
    const last = nodesRef.current[COUNT - 1];
    const previous = { x: last.x, y: last.y };
    const root = rootRef.current;
    last.x = clamp(point.x, 6, (root?.clientWidth || 360) - 6);
    last.y = clamp(point.y, 6, (root?.clientHeight || 180) - 6);
    velRef.current[COUNT - 1] = { x: last.x - previous.x, y: last.y - previous.y };
    setNodes(nodesRef.current.map((node) => ({ ...node })));
  }
  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = false;
    setDragging(false);
    if (reducedRef.current) reset();
    else start();
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      reset();
      return;
    }
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!reducedRef.current) {
        velRef.current[COUNT - 1] = { x: 7, y: -7 };
        start();
      }
      return;
    }
    const step = event.key === "ArrowLeft" ? [-22, 0] : event.key === "ArrowRight" ? [22, 0] : event.key === "ArrowUp" ? [0, -22] : event.key === "ArrowDown" ? [0, 22] : null;
    if (!step) return;
    event.preventDefault();
    const last = nodesRef.current[COUNT - 1];
    const root = rootRef.current;
    last.x = clamp(last.x + step[0], 6, (root?.clientWidth || 360) - 6);
    last.y = clamp(last.y + step[1], 6, (root?.clientHeight || 180) - 6);
    if (reducedRef.current) lineTo(last);
    else {
      velRef.current[COUNT - 1] = { x: step[0] * 0.2, y: step[1] * 0.2 };
      start();
    }
    setNodes(nodesRef.current.map((node) => ({ ...node })));
  }
  return (
    <div
      ref={rootRef} className={styles.root} role="group" tabIndex={0}
      aria-label="弹簧链：拖动末端圆点，方向键推动，空格给冲量"
      data-dragging={dragging}
      onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp} onKeyDown={handleKeyDown}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>SPRING · CHAIN</span>
        <span>{`K ${Math.round(stiffness)} · D ${Math.round(damping)}`}</span>
      </div>
      <span className={styles.mount} aria-hidden="true" style={{ transform: `translate3d(${nodes[0].x}px, ${nodes[0].y}px, 0) translate(-50%, -50%)` }} />
      {nodes.slice(1).map((node, index) => {
        const previous = nodes[index];
        const dx = node.x - previous.x;
        const dy = node.y - previous.y;
        return <span key={`link-${index}`} className={styles.link} aria-hidden="true" style={{ transform: `translate3d(${previous.x}px, ${previous.y}px, 0) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}deg) scaleX(${Math.hypot(dx, dy) || 1})` }} />;
      })}
      {nodes.map((node, index) => (
        <span key={`dot-${index}`} className={styles.dot} data-end={index === COUNT - 1} aria-hidden="true" style={{ transform: `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%)` }} />
      ))}
      <span className={styles.srOnly} aria-live="polite">{dragging ? "拖拽弹簧链" : ""}</span>
    </div>
  );
}
