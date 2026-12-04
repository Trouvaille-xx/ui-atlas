"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./xylophone.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Xylophone({ params }: DemoProps) {
  const keys = clamp(Math.round(Number(params.keys ?? 7)), 5, 9);
  const ring = clamp(Number(params.ring ?? 55), 0, 100);
  const [pressed, setPressed] = useState<number | null>(null);
  const [ripples, setRipples] = useState<Array<{ id: number; index: number }>>([]);
  const [combo, setCombo] = useState(0);
  const seq = useRef(0);
  const lastHit = useRef(0);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function hit(index: number) {
    seq.current += 1;
    const now = performance.now();
    setRipples((prev) => [...prev.slice(-10), { id: seq.current, index }]);
    setCombo((current) => (now - lastHit.current < 600 ? current + 1 : 1));
    lastHit.current = now;
    setPressed(index);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCombo(0), 1400);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>木琴</span>
        <span className={styles.state} aria-live="polite">{combo > 1 ? `连击 ${combo}` : "点按琴键"}</span>
      </div>
      <div className={styles.stage}>
        <div className={styles.bars} role="group" aria-label="木琴琴键">
          {Array.from({ length: keys }, (_, index) => {
            const distance = pressed === null ? 9 : Math.abs(index - pressed);
            const resonance = pressed !== null && index !== pressed ? Math.max(0, 1 - distance / 2.4) * (ring / 100) : 0;
            const height = 58 + ((keys - 1 - index) / Math.max(1, keys - 1)) * 26;
            const ripple = ripples.filter((item) => item.index === index).slice(-1)[0];
            return (
              <button
                key={index}
                type="button"
                className={styles.bar}
                style={{
                  blockSize: `${height}%`,
                  transform: pressed === index ? "translateY(0.34rem)" : `translateY(${(-resonance * 0.14).toFixed(2)}rem)`,
                }}
                aria-label={`琴键 ${index + 1}`}
                onPointerDown={(event) => {
                  if (event.pointerType === "mouse" && event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  hit(index);
                }}
                onPointerUp={() => setPressed(null)}
                onPointerCancel={() => setPressed(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    if (!event.repeat) hit(index);
                  }
                }}
                onKeyUp={(event) => {
                  if (event.key === "Enter" || event.key === " ") setPressed(null);
                }}
              >
                <span className={styles.cap} aria-hidden="true" />
                {ripple ? <span key={ripple.id} className={styles.ripple} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
