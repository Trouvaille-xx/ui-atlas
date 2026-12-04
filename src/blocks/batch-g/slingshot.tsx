"use client";
import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./slingshot.module.css";
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export default function Slingshot({ params }: DemoProps) {
  const power = clamp(Number(params.power ?? 55), 0, 100);
  const trail = clamp(Number(params.trail ?? 55), 0, 100);
  const [size, setSize] = useState({ w: 360, h: 200 });
  const [ball, setBall] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [flying, setFlying] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const timerRef = useRef(0);
  const dragRef = useRef(false);
  const flyRef = useRef(false);
  const reducedRef = useRef(false);
  const restY = (height: number) => height * 0.52;
  const anchor = { x: size.w * 0.5, y: restY(size.h) };
  const groundY = size.h * 0.82;
  const maxPull = Math.max(40, Math.min(size.w, size.h) * 0.34);
  const pull = { x: ball.x - anchor.x, y: ball.y - anchor.y };
  const ratio = clamp(Math.hypot(pull.x, pull.y) / maxPull, 0, 1);
  const strength = Math.round(ratio * 100);
  const angle = ratio > 0.1 ? Math.round((Math.atan2(pull.y, -pull.x) * 180) / Math.PI) : null;
  const impulse = 0.1 + (power / 100) * 0.16;
  const tips = [{ x: anchor.x - Math.min(40, size.w * 0.075), y: anchor.y - 4 }, { x: anchor.x + Math.min(40, size.w * 0.075), y: anchor.y - 4 }];
  const base = { x: anchor.x, y: Math.min(size.h - 10, anchor.y + Math.min(size.h * 0.32, 96)) };
  const handleH = Math.max(0, size.h - 8 - base.y);
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onMotion = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onMotion);
    const measure = () => {
      const rect = node.getBoundingClientRect();
      const next = { w: rect.width || 360, h: rect.height || 200 };
      setSize(next);
      if (!dragRef.current && !flyRef.current) setBall({ x: next.w * 0.5, y: restY(next.h) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", onMotion);
      cancelAnimationFrame(rafRef.current);
      window.clearTimeout(timerRef.current);
    };
  }, []);
  function place(clientX: number, clientY: number) {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = clientX - rect.left - anchor.x, dy = clientY - rect.top - anchor.y;
    const scale = Math.min(1, maxPull / (Math.hypot(dx, dy) || 1));
    setBall({ x: anchor.x + dx * scale, y: anchor.y + dy * scale });
  }
  function reset() {
    cancelAnimationFrame(rafRef.current);
    window.clearTimeout(timerRef.current);
    flyRef.current = false;
    setFlying(false);
    setBall({ x: size.w * 0.5, y: restY(size.h) });
  }  function launch() {
    if (dragRef.current || flyRef.current) return;
    const dx = ball.x - anchor.x, dy = ball.y - anchor.y;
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
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = false;
    setDragging(false);
    if (ratio > 0.12) launch();
    else reset();
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === " " || event.key === "Enter") { event.preventDefault(); launch(); return; }
    if (event.key === "Escape") { event.preventDefault(); reset(); return; }
    const step = event.key === "ArrowLeft" ? [-9, 0] : event.key === "ArrowRight" ? [9, 0] : event.key === "ArrowUp" ? [0, -9] : event.key === "ArrowDown" ? [0, 9] : null;
    if (!step) return;
    event.preventDefault();
    const dx = clamp(ball.x - anchor.x + step[0], -maxPull, maxPull);
    const dy = clamp(ball.y - anchor.y + step[1], -maxPull, maxPull);
    const scale = Math.min(1, maxPull / (Math.hypot(dx, dy) || 1));
    setBall({ x: anchor.x + dx * scale, y: anchor.y + dy * scale });
  }
  const preview: Array<{ x: number; y: number }> = [];
  let landing: { x: number; y: number } | null = null;
  if (ratio > 0.1 && !flying) {
    const count = Math.round(6 + (trail / 100) * 14);
    const gap = Math.max(7, Math.min(size.w, size.h) * 0.035);
    let vx = -pull.x * impulse, vy = -pull.y * impulse, x = ball.x, y = ball.y, travel = 0, lastX = x, lastY = y;
    for (let frame = 0; frame < 240; frame += 1) {
      vy += 0.32;
      x += vx;
      y += vy;
      travel += Math.hypot(x - lastX, y - lastY);
      lastX = x;
      lastY = y;
      if (travel >= gap && preview.length < count && x > 3 && x < size.w - 3 && y > 3) {
        preview.push({ x, y });
        travel = 0;
      }
      if (!landing && y >= groundY) landing = { x: clamp(x, 16, size.w - 16), y: groundY };
      if (y > size.h + 60) break;
    }
  }
  const armStyle = (tip: { x: number; y: number }) => {
    const dx = tip.x - base.x, dy = tip.y - base.y;
    return `translate3d(${base.x}px, ${base.y}px, 0) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}deg) scaleX(${Math.hypot(dx, dy)})`;
  };
  const bandStyle = (tip: { x: number; y: number }, side: number) => {
    const endX = ball.x + side * 9, dx = endX - tip.x, dy = ball.y - tip.y;
    return `translate3d(${tip.x}px, ${tip.y}px, 0) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}deg) scaleX(${Math.hypot(dx, dy) || 1}) scaleY(${1 - ratio * 0.3})`;
  };
  const stats = [{ k: "PWR", v: String(strength).padStart(2, "0"), p: strength / 100 }, { k: "ANG", v: angle === null ? "—" : `${angle}°`, p: angle === null ? 0 : Math.min(1, Math.abs(angle) / 90) }];
  return (
    <div ref={rootRef} className={styles.arena} role="group" tabIndex={0} aria-label="弹弓：拖动皮兜或方向键瞄准，空格发射" data-dragging={dragging} data-flying={flying} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={reset} onKeyDown={handleKeyDown}>
      <span className={styles.ground} aria-hidden="true" />
      <span className={styles.prong} aria-hidden="true" style={{ transform: armStyle(tips[0]) }} />
      <span className={styles.prong} aria-hidden="true" style={{ transform: armStyle(tips[1]) }} />
      <span className={styles.crossbar} aria-hidden="true" style={{ transform: `translate3d(${base.x}px, ${base.y}px, 0) translate(-50%, -50%)` }} />
      <span className={styles.handle} aria-hidden="true" style={{ left: base.x, top: base.y, blockSize: handleH }} />
      <span className={styles.band} aria-hidden="true" style={{ transform: bandStyle(tips[0], -1) }} />
      <span className={styles.band} aria-hidden="true" style={{ transform: bandStyle(tips[1], 1) }} />
      {preview.map((dot, index) => (
        <span key={index} className={styles.dot} aria-hidden="true" style={{ transform: `translate3d(${dot.x}px, ${dot.y}px, 0) translate(-50%, -50%)`, opacity: 0.7 - (index / Math.max(1, preview.length)) * 0.35 }} />
      ))}
      {landing ? <span className={styles.landing} aria-hidden="true" style={{ transform: `translate3d(${landing.x}px, ${landing.y}px, 0) translate(-50%, -50%)` }} /> : null}
      <span className={styles.pouch} aria-hidden="true" style={{ transform: `translate3d(${ball.x}px, ${ball.y}px, 0) translate(-50%, -50%)` }} />
      <span className={styles.ball} aria-hidden="true" style={{ transform: `translate3d(${ball.x}px, ${ball.y}px, 0) translate(-50%, -50%)`, transition: dragging || flying ? "none" : "transform 420ms cubic-bezier(0.22, 1.3, 0.36, 1)" }} />
      <span className={styles.title} aria-hidden="true">SLINGSHOT</span>
      <div className={styles.stats} aria-hidden="true">
        {stats.map((item) => <div key={item.k} className={styles.stat}><span>{item.k}</span><b>{item.v}</b><i><span style={{ transform: `scaleX(${item.p})` }} /></i></div>)}
      </div>
      <span className={styles.srOnly} aria-live="polite">{`力度 ${strength}，角度 ${angle === null ? "未瞄准" : `${angle} 度`}`}</span>
    </div>
  );
}
