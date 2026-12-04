"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./door-hinge.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function DoorHinge({ params }: DemoProps) {
  const damping = clamp(Number(params.damp ?? 55), 0, 100);
  const limit = clamp(Number(params.limit ?? 55), 0, 100);
  const maxAngle = 95 + limit * 0.65;
  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const angleRef = useRef(0);
  const restRef = useRef(0);
  const velocity = useRef(0);
  const rafRef = useRef(0);
  const dragRef = useRef({ x: 0, angle: 0, last: 0 });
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
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function put(next: number) {
    angleRef.current = clamp(next, 0, maxAngle);
    setAngle(angleRef.current);
  }

  function settle(rest = angleRef.current) {
    cancelAnimationFrame(rafRef.current);
    restRef.current = clamp(rest, 0, maxAngle);
    if (reducedRef.current) {
      put(restRef.current);
      return;
    }
    const friction = 0.9 - (damping / 100) * 0.26;
    const run = () => {
      velocity.current += (restRef.current - angleRef.current) * 0.12;
      velocity.current *= friction;
      if (Math.abs(velocity.current) < 0.08 && Math.abs(restRef.current - angleRef.current) < 0.1) {
        put(restRef.current);
        rafRef.current = 0;
        return;
      }
      put(angleRef.current + velocity.current);
      rafRef.current = requestAnimationFrame(run);
    };
    rafRef.current = requestAnimationFrame(run);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    dragRef.current = { x: event.clientX, angle: angleRef.current, last: event.clientX };
    velocity.current = 0;
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const step = dragRef.current.last - event.clientX;
    dragRef.current.last = event.clientX;
    const dx = dragRef.current.x - event.clientX;
    put(dragRef.current.angle + dx * 0.62);
    velocity.current = clamp(step * 0.22, -5, 5);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
    settle(angleRef.current);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      settle(clamp(angleRef.current + 12, 0, maxAngle));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      settle(clamp(angleRef.current - 12, 0, maxAngle));
    } else if (event.key === "Home" || event.key === "Escape") {
      event.preventDefault();
      settle(0);
    } else if (event.key === "End") {
      event.preventDefault();
      settle(maxAngle);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      settle(angleRef.current > 12 ? 0 : maxAngle * 0.85);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>DOOR · HINGE</span>
        <span>{`${Math.round(angle)}°`}</span>
      </div>
      <div
        className={styles.scene}
        role="slider"
        tabIndex={0}
        aria-label="门：拖动门板控制开角，双击关门"
        aria-valuemin={0}
        aria-valuemax={Math.round(maxAngle)}
        aria-valuenow={Math.round(angle)}
        data-dragging={dragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => settle(0)}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.frame}>
          <div className={styles.room} aria-hidden="true">
            <span className={styles.roomTag}>ROOM · 01</span>
            <span className={styles.roomTitle}>门后是另一间</span>
            <span className={styles.roomLine} />
            <span className={styles.roomLine} data-short="true" />
            <span className={styles.roomDot} />
          </div>
          <div className={styles.door} style={{ transform: `rotateY(${-angle}deg)` }}>
            <div className={styles.doorFace}>
              <span className={styles.doorTag}>OPEN</span>
              <span className={styles.doorRule} />
              <span className={styles.handle} />
            </div>
          </div>
          <span className={styles.jamb} aria-hidden="true" />
        </div>
      </div>
      <span className={styles.srOnly} aria-live="polite">{angle > 12 ? "门开着" : "门关着"}</span>
    </div>
  );
}
