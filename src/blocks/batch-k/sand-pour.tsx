"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./sand-pour.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Grain = { id: number; x: number; y: number; size: number; speed: number };

export default function SandPour({ params }: DemoProps) {
  const rate = clamp(Number(params.rate ?? 55), 0, 100);
  const grain = clamp(Number(params.grain ?? 55), 0, 100);
  const [fill, setFill] = useState(0.18);
  const [grains, setGrains] = useState<Grain[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sizeRef = useRef({ w: 360, h: 200 });
  const fillRef = useRef(0.18);
  const grainsRef = useRef<Grain[]>([]);
  const rafRef = useRef(0);
  const lastSpawn = useRef(0);
  const seed = useRef(0);
  const reducedRef = useRef(false);
  const spawnGap = 150 - rate * 1.1;
  const grainSize = 2 + grain * 0.035;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      sizeRef.current = { w: root.clientWidth || 360, h: root.clientHeight || 200 };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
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
    };
  }, []);

  function spawn(width: number, height: number) {
    seed.current += 1;
    const spread = 3 + fillRef.current * 5;
    grainsRef.current.push({
      id: seed.current,
      x: width * 0.5 + (Math.random() * 2 - 1) * spread,
      y: height * 0.2,
      size: grainSize * (0.75 + Math.random() * 0.5),
      speed: 1.2 + rate * 0.02 + Math.random() * 0.5,
    });
    if (grainsRef.current.length > 90) grainsRef.current.shift();
  }

  function start() {
    if (rafRef.current || reducedRef.current) return;
    lastSpawn.current = performance.now();
    const tick = (now: number) => {
      const { w, h } = sizeRef.current;
      if (fillRef.current < 1 && now - lastSpawn.current > spawnGap) {
        lastSpawn.current = now;
        spawn(w, h);
      }
      const pileTop = h * (0.88 - fillRef.current * 0.54);
      let absorbed = 0;
      const alive: Grain[] = [];
      for (const item of grainsRef.current) {
        item.y += item.speed;
        if (item.y >= pileTop) {
          absorbed += 0.018;
          continue;
        }
        alive.push(item);
      }
      if (absorbed > 0) {
        fillRef.current = Math.min(1, fillRef.current + absorbed);
        setFill(fillRef.current);
      }
      grainsRef.current = alive;
      setGrains(alive.map((item) => ({ ...item })));
      if (fillRef.current >= 1 && alive.length === 0) {
        rafRef.current = 0;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    if (reducedRef.current) {
      fillRef.current = 1;
      setFill(1);
      return;
    }
    start();
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function flip() {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    grainsRef.current = [];
    setGrains([]);
    if (reducedRef.current) {
      fillRef.current = 1;
      setFill(1);
      return;
    }
    fillRef.current = 0.03;
    setFill(0.03);
    start();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    flip();
  }

  return (
    <div ref={rootRef} className={styles.root} role="button" tabIndex={0} aria-label="沙漏堆沙：点击或空格翻转重来" onClick={flip} onKeyDown={handleKeyDown}>
      <div className={styles.hud} aria-hidden="true">
        <span>SAND · POUR</span>
        <span>{`${Math.round(fill * 100)}%`}</span>
      </div>
      <span className={styles.funnel} aria-hidden="true"><span /><span /></span>
      <span className={styles.stream} aria-hidden="true" style={{ transform: `translateX(-50%) scaleX(${Math.max(0.06, 1 - fill * 0.9)})` }} />
      <span className={styles.pile} aria-hidden="true" style={{ inlineSize: `${24 + fill * 46}%`, blockSize: `${fill * 54}%` }} />
      {grains.map((item) => (
        <span key={item.id} className={styles.grain} aria-hidden="true" style={{ left: item.x, top: item.y, inlineSize: item.size, blockSize: item.size }} />
      ))}
      <span className={styles.srOnly} aria-live="polite">{fill >= 1 ? "沙堆已满，点击翻转重来" : "正在落沙"}</span>
    </div>
  );
}
