"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./magnetic-filings.module.css";

const COUNT = 130;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Point = { x: number; y: number };
type Filing = { x: number; y: number; r: number; vx: number; vy: number };

export default function MagneticFilings({ params }: DemoProps) {
  const fieldParam = clamp(Number(params.field ?? 55), 0, 100);
  const alignParam = clamp(Number(params.align ?? 55), 0, 100);
  const [magnet, setMagnet] = useState<Point | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const panel = useRef<HTMLDivElement | null>(null);
  const nodes = useRef<Array<HTMLSpanElement | null>>([]);
  const filings = useRef<Filing[]>([]);
  const magnetRef = useRef<Point | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const raf = useRef(0);
  const reduced = useRef(false);
  const bases = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, index) => ({
        x: (((index * 37) % 101) / 100) * 0.94 + 0.03,
        y: (((index * 61) % 97) / 100) * 0.94 + 0.03,
      })),
    [],
  );
  const radius = 42 + fieldParam * 1.9;
  const pull = (3 + (alignParam / 100) * 13) * (fieldParam / 100) * 1.8;

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      sizeRef.current = { w: rect.width, h: rect.height };
      setSize(sizeRef.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function loop() {
    cancelAnimationFrame(raf.current);
    const { w, h } = sizeRef.current;
    if (!w || !h) return;
    if (filings.current.length === 0) {
      filings.current = bases.map((base) => ({ x: base.x * w, y: base.y * h, r: 0, vx: 0, vy: 0 }));
    }
    const tick = () => {
      const source = filings.current;
      const target = magnetRef.current;
      let drift = 0;
      let speed = 0;
      for (let index = 0; index < COUNT; index += 1) {
        const filing = source[index];
        const home = bases[index];
        let tx = home.x * w;
        let ty = home.y * h;
        let tr = ((index * 53) % 140) - 70;
        if (target) {
          const dx = target.x - home.x * w;
          const dy = target.y - home.y * h;
          const distance = Math.hypot(dx, dy) || 1;
          const influence = Math.max(0, 1 - distance / radius);
          if (influence > 0.02) {
            tx += (dx / distance) * pull * influence * 4;
            ty += (dy / distance) * pull * influence * 4;
            const aligned = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
            tr = tr * (1 - influence) + aligned * influence;
          }
        }
        filing.vx = (filing.vx + (tx - filing.x) * 0.08) * 0.82;
        filing.vy = (filing.vy + (ty - filing.y) * 0.08) * 0.82;
        filing.x += filing.vx;
        filing.y += filing.vy;
        filing.r += (tr - filing.r) * 0.12;
        drift = Math.max(drift, Math.abs(filing.x - tx) + Math.abs(filing.y - ty));
        speed = Math.max(speed, Math.abs(filing.vx) + Math.abs(filing.vy));
        const node = nodes.current[index];
        if (node) {
          node.style.transform = `translate3d(${filing.x.toFixed(2)}px, ${filing.y.toFixed(2)}px, 0) rotate(${filing.r.toFixed(1)}deg)`;
        }
      }
      if (!target && drift < 0.5 && speed < 0.02) {
        nodes.current.forEach((node, index) => {
          const base = ((index * 53) % 140) - 70;
          if (node) node.style.transform = `translate3d(0, 0, 0) rotate(${base}deg)`;
          const filing = source[index];
          if (!filing) return;
          filing.x = bases[index].x * w;
          filing.y = bases[index].y * h;
          filing.vx = 0;
          filing.vy = 0;
          filing.r = base;
        });
        raf.current = 0;
      } else {
        raf.current = requestAnimationFrame(tick);
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function setMagnetAt(x: number, y: number) {
    magnetRef.current = { x, y };
    setMagnet(magnetRef.current);
    loop();
  }

  function clear() {
    magnetRef.current = null;
    setMagnet(null);
    loop();
  }

  function pointer(event: React.PointerEvent<HTMLDivElement>) {
    const rect = panel.current?.getBoundingClientRect();
    if (!rect) return;
    setMagnetAt(event.clientX - rect.left, event.clientY - rect.top);
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    const { w, h } = sizeRef.current;
    const current = magnetRef.current ?? { x: w / 2, y: h / 2 };
    const step = 14;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setMagnetAt(w / 2, h / 2);
      return;
    }
    if (event.key === "Escape") {
      clear();
      return;
    }
    let next = current;
    if (event.key === "ArrowLeft") next = { x: clamp(current.x - step, 0, w), y: current.y };
    else if (event.key === "ArrowRight") next = { x: clamp(current.x + step, 0, w), y: current.y };
    else if (event.key === "ArrowUp") next = { x: current.x, y: clamp(current.y - step, 0, h) };
    else if (event.key === "ArrowDown") next = { x: current.x, y: clamp(current.y + step, 0, h) };
    else return;
    event.preventDefault();
    setMagnetAt(next.x, next.y);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>铁屑</span>
        <span className={styles.state} aria-live="polite">{magnet ? "磁铁靠近中" : "散落"}</span>
      </div>
      <div
        ref={panel}
        className={styles.panel}
        role="group"
        tabIndex={0}
        aria-label="铁屑面板，拖动或方向键移动磁铁"
        style={{ "--size": size.w } as React.CSSProperties}
        onPointerMove={pointer}
        onPointerDown={pointer}
        onPointerLeave={clear}
        onFocus={() => setMagnetAt(sizeRef.current.w / 2, sizeRef.current.h / 2)}
        onBlur={clear}
        onKeyDown={handleKey}
      >
        {bases.map((base, index) => (
          <span
            key={index}
            ref={(node) => { nodes.current[index] = node; }}
            className={styles.filing}
            style={{ insetInlineStart: `${base.x * 100}%`, insetBlockStart: `${base.y * 100}%`, transform: `rotate(${((index * 53) % 140) - 70}deg)` }}
            aria-hidden="true"
          />
        ))}
        {magnet ? (
          <span className={styles.magnet} style={{ transform: `translate3d(${magnet.x}px, ${magnet.y}px, 0)` }} aria-hidden="true">
            <span className={styles.magnetPole} />
            <span className={styles.magnetPoleEnd} />
          </span>
        ) : null}
      </div>
    </div>
  );
}
