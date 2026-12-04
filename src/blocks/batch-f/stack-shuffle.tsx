"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./stack-shuffle.module.css";

const CARDS = [
  { id: 0, label: "品牌规范" },
  { id: 1, label: "组件库" },
  { id: 2, label: "动效规则" },
  { id: 3, label: "图标栅格" },
  { id: 4, label: "文案语气" },
];
const TOTAL = CARDS.length;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Flying = { id: number; stage: "out" | "in"; dir: 1 | -1 };

export default function StackShuffle({ params }: DemoProps) {
  const speed = clamp(Number(params.speed ?? 55), 0, 100);
  const arc = clamp(Number(params.arc ?? 55), 0, 100);
  const [order, setOrder] = useState(() => CARDS.map((card) => card.id));
  const [flying, setFlying] = useState<Flying | null>(null);
  const [live, setLive] = useState("");
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const timers = useRef<number[]>([]);
  const dirRef = useRef<1 | -1>(1);
  const reduced = useRef(false);
  const startRef = useRef({ x: 0, y: 0, moved: false });

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function shuffle() {
    if (flying) return;
    setDrag({ x: 0, y: 0, active: false });
    const id = order[0];
    const label = CARDS.find((card) => card.id === id)?.label ?? "";
    if (reduced.current) {
      setOrder((prev) => [...prev.slice(1), prev[0]]);
      setLive(`${label} 移到最下面`);
      return;
    }
    const dir = dirRef.current;
    dirRef.current = dir === 1 ? -1 : 1;
    const half = Math.round((480 - speed * 2.4) / 2);
    setFlying({ id, stage: "out", dir });
    setLive("");
    timers.current.push(
      window.setTimeout(() => {
        setOrder((prev) => [...prev.slice(1), prev[0]]);
        setFlying({ id, stage: "in", dir });
      }, half),
    );
    timers.current.push(
      window.setTimeout(() => {
        setFlying(null);
        setLive(`${label} 移到最下面`);
      }, half * 2),
    );
  }

  // 叠放方向：左上 → 右下，每深一层往右下方错开
  const gapX = 0.55;
  const gapY = 0.85;
  const flyX = 1 + arc * 0.055;
  const flyY = 0.9 + arc * 0.014;
  const tilt = 3 + arc * 0.12;
  const base = Math.round(480 - speed * 2.4);
  const half = Math.round(base / 2);
  const restStyle = (index: number): CSSProperties => ({
    transform: `translate3d(${(index * gapX).toFixed(2)}rem, ${(index * gapY).toFixed(2)}rem, 0) scale(${(1 - index * 0.028).toFixed(3)})`,
    transition: `transform ${base}ms cubic-bezier(0.2, 0.9, 0.25, 1)`,
    zIndex: TOTAL - index,
  });

  function handleDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (flying) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = { x: event.clientX, y: event.clientY, moved: false };
    setDrag({ x: 0, y: 0, active: true });
  }

  function handleMove(event: React.PointerEvent<HTMLButtonElement>) {
    if (!drag.active) return;
    const dx = event.clientX - startRef.current.x;
    const dy = event.clientY - startRef.current.y;
    if (!startRef.current.moved && Math.hypot(dx, dy) < 6) return;
    startRef.current.moved = true;
    setDrag({ x: clamp(dx, -140, 140), y: clamp(dy, -120, 160), active: true });
  }

  function handleUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (!drag.active) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const moved = startRef.current.moved;
    const pull = Math.hypot(drag.x, drag.y);
    if (moved && pull > 64) {
      shuffle();
      return;
    }
    setDrag({ x: 0, y: 0, active: false });
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>牌堆</span>
        <span className={styles.live} aria-live="polite">{live || `${TOTAL} 张 · 点按或拖动`}</span>
      </div>

      <div className={styles.stack}>
        {order.map((id, index) => {
          const card = CARDS.find((item) => item.id === id);
          const isFlying = flying?.id === id;
          const isTop = index === 0;
          let style = restStyle(index);
          if (isTop && drag.active) {
            style = {
              transform: `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${(drag.x * 0.04).toFixed(2)}deg) scale(1.03)`,
              transition: "none",
              zIndex: TOTAL + 1,
            };
          }
          if (isFlying && flying) {
            style =
              flying.stage === "out"
                ? {
                    transform: `translate3d(${flying.dir * flyX}rem, ${-flyY}rem, 0) rotate(${flying.dir * tilt}deg) scale(1.04)`,
                    transition: `transform ${half}ms cubic-bezier(0.2, 0.8, 0.25, 1)`,
                    zIndex: TOTAL + 2,
                  }
                : {
                    transform: `translate3d(${((TOTAL - 1) * gapX).toFixed(2)}rem, ${((TOTAL - 1) * gapY).toFixed(2)}rem, 0) rotate(0deg) scale(1)`,
                    transition: `transform ${half}ms cubic-bezier(0.25, 1.3, 0.45, 1)`,
                    zIndex: TOTAL + 2,
                  };
          }
          return (
            <button
              key={id}
              type="button"
              className={styles.card}
              style={style}
              aria-label={`${card?.label ?? ""}，第 ${index + 1} 张，点击或拖动洗牌`}
              onPointerDown={isTop ? handleDown : undefined}
              onPointerMove={isTop ? handleMove : undefined}
              onPointerUp={isTop ? handleUp : undefined}
              onPointerCancel={isTop ? handleUp : undefined}
              onClick={() => {
                if (startRef.current.moved) {
                  startRef.current.moved = false;
                  return;
                }
                shuffle();
              }}
            >
              <span className={styles.number}>{String((card?.id ?? 0) + 1).padStart(2, "0")}</span>
              <span className={styles.label}>{card?.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
