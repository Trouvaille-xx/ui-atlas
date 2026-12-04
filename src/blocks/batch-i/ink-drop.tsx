"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./ink-drop.module.css";

const BLOBS = [
  { x: 0, y: 0, s: 1 },
  { x: -0.34, y: 0.08, s: 0.74 },
  { x: 0.3, y: -0.2, s: 0.68 },
  { x: 0.2, y: 0.34, s: 0.6 },
  { x: -0.24, y: -0.3, s: 0.52 },
  { x: 0.44, y: 0.18, s: 0.42 },
  { x: -0.44, y: -0.12, s: 0.36 },
  { x: 0.04, y: 0.45, s: 0.32 },
  { x: -0.58, y: 0.26, s: 0.14 },
  { x: 0.6, y: -0.28, s: 0.12 },
  { x: 0.48, y: 0.44, s: 0.1 },
  { x: -0.5, y: -0.4, s: 0.13 },
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Drop = { id: number; x: number; y: number; size: number; jitter: number };

export default function InkDrop({ params }: DemoProps) {
  const spread = clamp(Number(params.spread ?? 55), 0, 100);
  const fade = clamp(Number(params.fade ?? 55), 0, 100);
  const duration = 700 + fade * 12;

  const [drops, setDrops] = useState<Drop[]>([]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const seed = useRef(0);
  const timers = useRef<number[]>([]);
  const reducedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  function addAt(clientX: number, clientY: number) {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const id = seed.current + 1;
    seed.current = id;
    const size = Math.min(rect.width, rect.height) * (0.16 + (spread / 100) * 0.32);
    const drop = { id, x: clientX - rect.left, y: clientY - rect.top, size, jitter: ((id * 37) % 100) / 100 };
    setDrops((current) => [...current.slice(-19), drop]);
    timers.current.push(window.setTimeout(() => {
      setDrops((current) => current.filter((item) => item.id !== id));
    }, duration + 80));
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    addAt(event.clientX, event.clientY);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const round = seed.current;
    addAt(rect.left + rect.width * (0.3 + ((round * 17) % 44) / 100), rect.top + rect.height * (0.32 + ((round * 29) % 36) / 100));
  }

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="button"
      tabIndex={0}
      aria-label="墨滴画布：点击任意位置落墨，按空格也可"
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>INK · DROP</span>
        <span>{`${String(drops.length).padStart(2, "0")} DROPS`}</span>
      </div>

      <span className={styles.stain} aria-hidden="true">
        {BLOBS.slice(1, 6).map((blob, index) => (
          <span key={index} style={{ inlineSize: `${blob.s * 100}%`, blockSize: `${blob.s * 100}%`, left: `${50 + blob.x * 100}%`, top: `${50 + blob.y * 100}%` }} />
        ))}
      </span>

      {drops.map((drop) => (
        <span
          key={drop.id}
          className={styles.drop}
          aria-hidden="true"
          style={{ left: drop.x, top: drop.y, inlineSize: drop.size, blockSize: drop.size, "--dur": duration } as CSSProperties}
        >
          {BLOBS.map((blob, index) => {
            const wobble = (drop.jitter + index * 0.17) % 1 - 0.5;
            return (
              <span
                key={index}
                className={styles.blob}
                style={{
                  inlineSize: `${blob.s * 100}%`,
                  blockSize: `${blob.s * 100}%`,
                  left: `${50 + (blob.x + wobble * 0.14) * 100}%`,
                  top: `${50 + (blob.y - wobble * 0.12) * 100}%`,
                }}
              />
            );
          })}
        </span>
      ))}

      <span className={styles.srOnly} aria-live="polite">
        {drops.length ? `已落下 ${drops.length} 滴墨` : ""}
      </span>
    </div>
  );
}
