"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./labyrinth-tilt.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const R = 0.045;
const WALLS = [
  { x: 0.12, y: 0.28, w: 0.42, h: 0.035 },
  { x: 0.62, y: 0.12, w: 0.035, h: 0.35 },
  { x: 0.3, y: 0.62, w: 0.5, h: 0.035 },
  { x: 0.16, y: 0.55, w: 0.035, h: 0.3 },
  { x: 0.55, y: 0.82, w: 0.32, h: 0.035 },
];

type Ball = { x: number; y: number; vx: number; vy: number };

export default function LabyrinthTilt({ params }: DemoProps) {
  const tiltParam = clamp(Number(params.tilt ?? 55), 0, 100);
  const friction = clamp(Number(params.friction ?? 55), 0, 100);
  const maxTilt = 4 + tiltParam * 0.14;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [ball, setBall] = useState<Ball>({ x: 0.5, y: 0.5, vx: 0, vy: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const board = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef({ x: 0, y: 0 });
  const ballRef = useRef<Ball>({ x: 0.5, y: 0.5, vx: 0, vy: 0 });
  const dragging = useRef(false);
  const raf = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useLayoutEffect(() => {
    const node = board.current;
    if (!node) return;
    const measure = () => {
      if (!node) return;
      setSize({ w: node.offsetWidth, h: node.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function loop() {
    cancelAnimationFrame(raf.current);
    const tick = () => {
      const t = tiltRef.current;
      const b = ballRef.current;
      const damp = 0.994 - (friction / 100) * 0.004;
      b.vx = (b.vx + t.x * 0.0009) * damp;
      b.vy = (b.vy + t.y * 0.0009) * damp;
      b.x += b.vx;
      b.y += b.vy;
      for (const wall of WALLS) {
        const cx = clamp(b.x, wall.x, wall.x + wall.w);
        const cy = clamp(b.y, wall.y, wall.y + wall.h);
        const dx = b.x - cx;
        const dy = b.y - cy;
        const distance = Math.hypot(dx, dy) || 0.0001;
        if (distance < R) {
          const nx = dx / distance;
          const ny = dy / distance;
          b.x = cx + nx * R;
          b.y = cy + ny * R;
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            b.vx -= nx * vn * 1.4;
            b.vy -= ny * vn * 1.4;
          }
        }
      }
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * 0.4; }
      if (b.x > 1 - R) { b.x = 1 - R; b.vx = -Math.abs(b.vx) * 0.4; }
      if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * 0.4; }
      if (b.y > 1 - R) { b.y = 1 - R; b.vy = -Math.abs(b.vy) * 0.4; }
      setBall({ ...b });
      if (!dragging.current) {
        tiltRef.current = { x: t.x * 0.93, y: t.y * 0.93 };
        if (Math.abs(tiltRef.current.x) + Math.abs(tiltRef.current.y) < 0.01) tiltRef.current = { x: 0, y: 0 };
        setTilt(tiltRef.current);
      }
      const moving = Math.abs(b.vx) + Math.abs(b.vy) > 0.0004;
      const tilting = Math.abs(tiltRef.current.x) + Math.abs(tiltRef.current.y) > 0.01;
      if (moving || tilting || dragging.current) raf.current = requestAnimationFrame(tick);
      else raf.current = 0;
    };
    raf.current = requestAnimationFrame(tick);
  }

  function tiltFrom(clientX: number, clientY: number) {
    const rect = board.current?.getBoundingClientRect();
    if (!rect) return;
    const next = {
      x: clamp((clientX - (rect.left + rect.width / 2)) / (rect.width / 2), -1, 1),
      y: clamp((clientY - (rect.top + rect.height / 2)) / (rect.height / 2), -1, 1),
    };
    tiltRef.current = next;
    setTilt(next);
    loop();
  }

  function reset() {
    ballRef.current = { x: 0.5, y: 0.5, vx: 0, vy: 0 };
    setBall({ ...ballRef.current });
    loop();
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = 0.25;
    if (event.key === "ArrowLeft") { event.preventDefault(); tiltRef.current = { ...tiltRef.current, x: clamp(tiltRef.current.x - step, -1, 1) }; setTilt(tiltRef.current); loop(); }
    else if (event.key === "ArrowRight") { event.preventDefault(); tiltRef.current = { ...tiltRef.current, x: clamp(tiltRef.current.x + step, -1, 1) }; setTilt(tiltRef.current); loop(); }
    else if (event.key === "ArrowUp") { event.preventDefault(); tiltRef.current = { ...tiltRef.current, y: clamp(tiltRef.current.y - step, -1, 1) }; setTilt(tiltRef.current); loop(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); tiltRef.current = { ...tiltRef.current, y: clamp(tiltRef.current.y + step, -1, 1) }; setTilt(tiltRef.current); loop(); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); reset(); }
  }

  const angleX = tilt.y * maxTilt;
  const angleY = -tilt.x * maxTilt;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>迷宫</span>
        <span className={styles.state} aria-live="polite">{Math.abs(tilt.x) + Math.abs(tilt.y) > 0.08 ? "倾斜中" : "水平"}</span>
      </div>
      <div
        className={styles.stage}
        role="slider"
        tabIndex={0}
        aria-label="倾斜迷宫，拖动棋盘或方向键倾斜"
        aria-valuemin={-100}
        aria-valuemax={100}
        aria-valuenow={Math.round(tilt.x * 100)}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragging.current = true;
          tiltFrom(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (dragging.current) tiltFrom(event.clientX, event.clientY);
        }}
        onPointerUp={() => { dragging.current = false; loop(); }}
        onPointerCancel={() => { dragging.current = false; loop(); }}
        onKeyDown={handleKey}
      >
        <div
          className={styles.board}
          ref={board}
          style={{ transform: `perspective(760px) rotateX(${angleX.toFixed(2)}deg) rotateY(${angleY.toFixed(2)}deg)` }}
          aria-hidden="true"
        >
          {WALLS.map((wall, index) => (
            <span
              key={index}
              className={styles.wall}
              style={{ insetInlineStart: `${wall.x * 100}%`, insetBlockStart: `${wall.y * 100}%`, inlineSize: `${wall.w * 100}%`, blockSize: `${wall.h * 100}%` }}
            />
          ))}
          <span
            className={styles.ball}
            style={{ transform: `translate3d(${ball.x * size.w}px, ${ball.y * size.h}px, 0) translate(-50%, -50%)` }}
          />
        </div>
      </div>
    </div>
  );
}
