"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./card-flip.module.css";

const POINTS = ["先定信息层级，再画界面。", "动效为理解服务，不为炫技。", "留白是节奏，不是浪费。"];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function CardFlip({ params }: DemoProps) {
  const depth = clamp(Number(params.depth ?? 55), 0, 100);
  const threshold = clamp(Number(params.threshold ?? 55), 0, 100);
  const thresholdDeg = 50 + threshold * 0.8;
  const perspective = 360 + depth * 10;

  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [rocking, setRocking] = useState(false);

  const angleRef = useRef(0);
  const startRef = useRef({ x: 0, angle: 0, moved: false });
  const widthRef = useRef(1);
  const reducedRef = useRef(false);
  const rockTimer = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      window.clearTimeout(rockTimer.current);
    };
  }, []);

  function put(next: number) {
    angleRef.current = next;
    setAngle(next);
  }

  // 翻面到位后给一点惯性摇摆，像卡片被按停
  function rock() {
    if (reducedRef.current) return;
    window.clearTimeout(rockTimer.current);
    setRocking(false);
    rockTimer.current = window.setTimeout(() => setRocking(true), 420);
  }

  function flip(target: number) {
    setDragging(false);
    setPressed(false);
    put(target);
    rock();
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    widthRef.current = event.currentTarget.getBoundingClientRect().width || 1;
    startRef.current = { x: event.clientX, angle: angleRef.current, moved: false };
    setPressed(true);
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const dx = event.clientX - startRef.current.x;
    if (!startRef.current.moved && Math.abs(dx) < 5) return;
    startRef.current.moved = true;
    put(clamp(startRef.current.angle + (dx / widthRef.current) * 180, 0, 180));
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setPressed(false);
    setDragging(false);
    if (!startRef.current.moved) {
      flip(angleRef.current >= 90 ? 0 : 180);
      return;
    }
    const start = startRef.current.angle;
    const current = angleRef.current;
    if (start < 90) flip(current >= thresholdDeg ? 180 : 0);
    else flip(current <= 180 - thresholdDeg ? 0 : 180);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      flip(angleRef.current >= 90 ? 0 : 180);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      flip(0);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      flip(180);
    }
  }

  const flipped = angle >= 90;
  const transition = dragging || reducedRef.current ? "transform 0ms" : "transform 520ms cubic-bezier(0.22, 1.2, 0.3, 1)";

  return (
    <div className={styles.field}>
      <div className={styles.hud} aria-hidden="true">
        <span>{flipped ? "BACK" : "FRONT"}</span>
        <span>{`${Math.round(angle)}\u00b0`}</span>
      </div>

      <div className={styles.stage} style={{ perspective: `${perspective}px` }}>
        <div
          className={styles.rock}
          data-rocking={rocking}
          onAnimationEnd={() => setRocking(false)}
        >
          <div
            className={styles.card}
            role="button"
            tabIndex={0}
            aria-label="翻转卡片，点击或拖动"
            aria-pressed={flipped}
            data-dragging={dragging}
            style={{
              transform: `rotateY(${angle}deg) scale(${pressed && !dragging ? 0.97 : 1})`,
              transition,
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
          >
          <div className={`${styles.face} ${styles.front}`}>
            <div className={styles.faceTop}>
              <span className={styles.mono}>01 / CARD</span>
              <span className={styles.dot} aria-hidden="true" />
            </div>
            <h3 className={styles.title}>把卡片翻过来</h3>
            <p className={styles.note}>正面写标题，背面留三条要点。</p>
            <span className={styles.rule} aria-hidden="true" />
          </div>
          <div className={`${styles.face} ${styles.back}`}>
            <div className={styles.faceTop}>
              <span className={styles.mono}>BACK / 03</span>
              <span className={styles.dot} aria-hidden="true" />
            </div>
            <ul className={styles.points}>
              {POINTS.map((point, index) => (
                <li key={point}>
                  <span className={styles.pointIndex}>{String(index + 1).padStart(2, "0")}</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
