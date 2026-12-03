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
  const timers = useRef<number[]>([]);
  const dirRef = useRef<1 | -1>(1);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function shuffle() {
    if (flying) return;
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

  const gap = 0.8;
  const flyX = 1 + arc * 0.055;
  const flyY = 0.9 + arc * 0.014;
  const tilt = 3 + arc * 0.12;
  const base = Math.round(480 - speed * 2.4);
  const half = Math.round(base / 2);
  const restStyle = (index: number): CSSProperties => ({
    transform: `translate3d(0, ${(index * gap).toFixed(2)}rem, 0) scale(${(1 - index * 0.035).toFixed(3)})`,
    transition: `transform ${base}ms cubic-bezier(0.2, 0.9, 0.25, 1)`,
    zIndex: TOTAL - index,
  });

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>牌堆</span>
        <span className={styles.live} aria-live="polite">{live || `${TOTAL} 张`}</span>
      </div>

      <div className={styles.stack}>
        {order.map((id, index) => {
          const card = CARDS.find((item) => item.id === id);
          const isFlying = flying?.id === id;
          let style = restStyle(index);
          if (isFlying && flying) {
            style =
              flying.stage === "out"
                ? {
                    transform: `translate3d(${flying.dir * flyX}rem, ${-flyY}rem, 0) rotate(${flying.dir * tilt}deg) scale(1.04)`,
                    transition: `transform ${half}ms cubic-bezier(0.2, 0.8, 0.25, 1)`,
                    zIndex: TOTAL + 2,
                  }
                : {
                    transform: `translate3d(0, ${((TOTAL - 1) * gap).toFixed(2)}rem, 0) rotate(0deg) scale(1)`,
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
              aria-label={`${card?.label ?? ""}，第 ${index + 1} 张，点击洗牌`}
              onClick={shuffle}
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
