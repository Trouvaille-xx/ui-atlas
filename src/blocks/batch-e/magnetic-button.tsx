"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./magnetic-button.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function MagneticButton({ params }: DemoProps) {
  const attraction = clamp(Number(params.attraction ?? 55), 0, 100);
  const size = clamp(Number(params.size ?? 55), 0, 100);

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [near, setNear] = useState(0);
  const [pressed, setPressed] = useState(false);
  const reducedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reducedRef.current || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const distance = Math.hypot(dx, dy) || 1;
    const reach = Math.min(rect.width, rect.height) * (0.38 + attraction * 0.003);
    const proximity = clamp(1 - distance / reach, 0, 1);
    const eased = Math.pow(proximity, 1.5);
    const pull = Math.min(rect.width, rect.height) * (0.04 + attraction * 0.0012);
    setNear(eased);
    setOffset({ x: (dx / distance) * eased * pull, y: (dy / distance) * eased * pull });
  }

  function reset() {
    setNear(0);
    setOffset({ x: 0, y: 0 });
    setPressed(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setPressed(true);
    }
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === " " || event.key === "Enter") {
      setPressed(false);
    }
  }

  const scaleX = pressed ? 1.07 : 1 + near * 0.05;
  const scaleY = pressed ? 0.86 : 1 + near * 0.05;
  const transition = pressed
    ? "transform 90ms ease"
    : near > 0.05
      ? "transform 140ms cubic-bezier(0.22, 1.4, 0.36, 1)"
      : "transform 480ms cubic-bezier(0.22, 1.4, 0.36, 1)";

  return (
    <div
      className={styles.field}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setPressed(true);
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        setPressed(false);
      }}
      onPointerCancel={reset}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>MAGNETIC · BUTTON</span>
        <span>{near > 0.06 ? `${Math.round(near * 100)}%` : "—"}</span>
      </div>

      <span
        className={styles.halo}
        aria-hidden="true"
        style={{
          inlineSize: `${8 + size * 0.04}rem`,
          blockSize: `${2.9 + size * 0.011}rem`,
          transform: `translate3d(${offset.x * 0.7}px, ${offset.y * 0.7}px, 0) scale(${1 + near * 0.22})`,
          opacity: near * 0.55,
        }}
      />

      <button
        type="button"
        className={styles.button}
        aria-label="磁吸按钮"
        style={{
          inlineSize: `${8 + size * 0.04}rem`,
          blockSize: `${2.9 + size * 0.011}rem`,
          transform: `translate3d(${offset.x}px, ${offset.y + (pressed ? 2 : 0)}px, 0) scale(${scaleX}, ${scaleY})`,
          transition,
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
      >
        <span className={styles.dot} aria-hidden="true" />
        靠近我
      </button>
    </div>
  );
}
