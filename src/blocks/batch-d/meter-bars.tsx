"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./meter-bars.module.css";

const ITEMS = [
  { label: "自然搜索", value: 4820 },
  { label: "应用商店", value: 3460 },
  { label: "社群推荐", value: 2710 },
  { label: "内容平台", value: 2140 },
  { label: "线下活动", value: 1380 },
];
const TOTAL = ITEMS.reduce((sum, item) => sum + item.value, 0);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function MeterBars({ params }: DemoProps) {
  const speed = clamp(Number(params.speed ?? 55), 0, 100);
  const stagger = clamp(Number(params.stagger ?? 55), 0, 100);
  const [active, setActive] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  const growMs = Math.round(1500 - speed * 11);
  const delayMs = Math.round((stagger / 100) * 85);
  const maxDelay = delayMs * (ITEMS.length - 1);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setTotal(TOTAL);
      return;
    }
    const duration = growMs + maxDelay;
    let frame = 0;
    let started = 0;
    const step = (time: number) => {
      if (!started) started = time;
      const progress = Math.min(1, (time - started) / duration);
      setTotal(Math.round(TOTAL * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [growMs, maxDelay]);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % ITEMS.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + ITEMS.length) % ITEMS.length;
    else if (event.key === "Escape") { setActive(null); return; }
    else return;
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  const style = { "--grow-dur": `${growMs}ms` } as CSSProperties;

  return (
    <div className={styles.wrap} style={style} key={`${speed}-${stagger}`}>
      <div className={styles.head}>
        <span className={styles.kicker}>渠道占比</span>
        <span className={styles.note}>{active === null ? "总计 5 项" : ITEMS[active].label}</span>
      </div>

      <div className={styles.list} data-active={active !== null}>
        {ITEMS.map((item, index) => {
          const share = Math.round((item.value / TOTAL) * 100);
          const isActive = active === index;
          return (
            <button
              key={item.label}
              ref={(node) => { buttons.current[index] = node; }}
              type="button"
              className={styles.row}
              data-active={isActive}
              aria-label={`${item.label}，${item.value}，占 ${share}%`}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(index); }}
              onPointerLeave={(event) => { if (event.pointerType === "mouse") setActive((cur) => (cur === index ? null : cur)); }}
              onPointerDown={(event) => { if (event.pointerType !== "mouse") setActive((cur) => (cur === index ? null : index)); }}
              onFocus={() => setActive(index)}
              onBlur={() => setActive((cur) => (cur === index ? null : cur))}
              onKeyDown={(event) => handleKey(event, index)}
            >
              <span className={styles.label}>{item.label}</span>
              <span className={styles.track}>
                <span
                  className={styles.fill}
                  style={{ width: `${(item.value / TOTAL) * 100}%`, animationDelay: `${index * delayMs}ms` }}
                />
              </span>
              <span className={styles.meta}>
                <span className={styles.value}>{isActive ? item.value.toLocaleString("en-US") : `${share}%`}</span>
                {isActive ? <span className={styles.share}>占 {share}%</span> : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.foot}>
        <span className={styles.footLabel}>总计</span>
        <span className={styles.total}>{total.toLocaleString("en-US")}</span>
      </div>
    </div>
  );
}
