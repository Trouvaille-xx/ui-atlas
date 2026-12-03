"use client";
import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./slingshot.module.css";
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export default function Slingshot({ params }: DemoProps) {
  const power = clamp(Number(params.power ?? 55), 0, 100);
  const trail = clamp(Number(params.trail ?? 55), 0, 100);
  const [size, setSize] = useState({ w: 360, h: 180 });
  const [ball, setBall] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [flying, setFlying] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const timerRef = useRef(0);
  const dragRef = useRef(false);
  const flyRef = useRef(false);
  const reducedRef = useRef(false);
  const anchor = { x: size.w * 0.5, y: size.h * 0.62 };
  const maxPull = Math.max(40, Math.min(size.w, size.h) * 0.34);
  const pull = { x: ball.x - anchor.x, y: ball.y - anchor.y };
  const ratio = clamp(Math.hypot(pull.x, pull.y) / maxPull, 0, 1);
  const strength = Math.round(ratio * 100);
  const angle = ratio > 0.1 ? Math.round((Math.atan2(pull.y, -pull.x) * 180) / Math.PI) : null;
  const impulse = 0.1 + (power / 100) * 0.16;
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      const next = { w: rect.width || 360, h: rect.height || 180 };
      setSize(next);
      if (!dragRef.current && !flyRef.current) setBall({ x: next.w * 0.5, y: next.h * 0.62 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(timerRef.current);
    };
  }, []);
  function place(clientX: number, clientY: number) {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = clientX - rect.left - anchor.x;
    const dy = clientY - rect.top - anchor.y;
    const scale = Math.min(1, maxPull / (Math.hypot(dx, dy) || 1));
    setBall({ x: anchor.x + dx * scale, y: anchor.y + dy * scale });
  }
  function reset() {
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(timerRef.current);
    flyRef.current = false;
    setFlying(false);
    setBall({ x: size.w * 0.5, y: size.h * 0.62 });
  }
  function launch() {
    if (dragRef.current || flyRef.current) return;
    const dx = ball.x - anchor.x;
    const dy = ball.y - anchor.y;
    if (Math.hypot(dx, dy) < 8) return;
    if (reducedRef.current) {
      reset();
      return;
    }
    flyRef.current = true;
    setFlying(true);
    let vx = -dx * impulse;
    let vy = -dy * impulse;
    let x = ball.x;
    let y = ball.y;
    let frames = 0;
    const step = () => {
      vy += 0.32;
      x += vx;
      y += vy;
      const pad = 14;
      if (x < pad || x > size.w - pad) {
        x = clamp(x, pad, size.w - pad);
        vx = -vx * 0.78;
      }
      if (y < pad || y > size.h - pad) {
        y = clamp(y, pad, size.h - pad);
        vy = -vy * 0.78;
        vx *= 0.9;
      }
      setBall({ x, y });
      frames += 1;
      if (frames < 110 && Math.hypot(vx, vy) > 1.4) rafRef.current = requestAnimationFrame(step);
      else {
        flyRef.current = false;
        setFlying(false);
        timerRef.current = window.setTimeout(reset, 450);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }
  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (Math.hypot(event.clientX - rect.left - ball.x, event.clientY - rect.top - ball.y) > 40) return;
    window.clearTimeout(timerRef.current);
    cancelAnimationFrame(rafRef.current);
    flyRef.current = false;
    setFlying(false);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = true;
    setDragging(true);
    place(event.clientX, event.clientY);
  }
  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current) place(event.clientX, event.clientY);
  }
  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = false;
    setDragging(false);
    if (ratio > 0.12) launch();
    else reset();
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      launch();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      reset();
      return;
    }
    const step = event.key === "ArrowLeft" ? [-9, 0] : event.key === "ArrowRight" ? [9, 0] : event.key === "ArrowUp" ? [0, -9] : event.key === "ArrowDown" ? [0, 9] : null;
    if (!step) return;
    event.preventDefault();
    const dx = clamp(ball.x - anchor.x + step[0], -maxPull, maxPull);
    const dy = clamp(ball.y - anchor.y + step[1], -maxPull, maxPull);
    const scale = Math.min(1, maxPull / (Math.hypot(dx, dy) || 1));
    setBall({ x: anchor.x + dx * scale, y: anchor.y + dy * scale });
  }
  const preview: Array<{ x: number; y: number }> = [];
  if (ratio > 0.1 && !flying) {
    const count = Math.round(5 + (trail / 100) * 15);
    let vx = -pull.x * impulse;
    let vy = -pull.y * impulse;
    let x = ball.x;
    let y = ball.y;
    for (let index = 0; index < count; index += 1) {
      for (let step = 0; step < 3; step += 1) {
        vy += 0.32;
        x += vx;
        y += vy;
      }
      preview.push({ x, y });
    }
  }
  const tips = [{ x: anchor.x - 13, y: anchor.y - 17 }, { x: anchor.x + 13, y: anchor.y - 17 }];
  const band = (tip: { x: number; y: number }) => {
    const dx = ball.x - tip.x;
    const dy = ball.y - tip.y;
    return `translate3d(${tip.x}px, ${tip.y}px, 0) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}deg) scaleX(${Math.hypot(dx, dy) || 1}) scaleY(${1 - ratio * 0.45})`;
  };
  return (
    <div
      ref={rootRef} className={styles.arena} role="group" tabIndex={0} aria-label="弹弓：拖动皮兜或方向键瞄准，空格发射"
      data-dragging={dragging} data-flying={flying} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp} onPointerCancel={reset} onKeyDown={handleKeyDown}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>SLINGSHOT</span><span>{`POWER ${String(strength).padStart(2, "0")}${angle === null ? "" : ` · ${angle}°`}`}</span>
      </div>
      <span className={styles.target} aria-hidden="true" />
      <span className={styles.anchor} aria-hidden="true" style={{ transform: `translate3d(${anchor.x}px, ${anchor.y}px, 0)` }} />
      <span className={styles.tip} aria-hidden="true" style={{ transform: `translate3d(${tips[0].x}px, ${tips[0].y}px, 0)` }} />
      <span className={styles.tip} aria-hidden="true" style={{ transform: `translate3d(${tips[1].x}px, ${tips[1].y}px, 0)` }} />
      <span className={styles.band} aria-hidden="true" style={{ transform: band(tips[0]) }} />
      <span className={styles.band} aria-hidden="true" style={{ transform: band(tips[1]) }} />
      {preview.map((dot, index) => (
        <span key={index} className={styles.dot} aria-hidden="true" style={{ transform: `translate3d(${dot.x}px, ${dot.y}px, 0)`, opacity: 0.55 - (index / Math.max(1, preview.length)) * 0.4 }} />
      ))}
      <span className={styles.ball} aria-hidden="true" style={{ transform: `translate3d(${ball.x}px, ${ball.y}px, 0)`, transition: dragging || flying ? "none" : "transform 420ms cubic-bezier(0.22, 1.3, 0.36, 1)" }} />
      <span className={styles.srOnly} aria-live="polite">{`力度 ${strength}，角度 ${angle === null ? "未瞄准" : `${angle} 度`}`}</span>
    </div>
  );
}
