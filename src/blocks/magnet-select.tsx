"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "./types";
import styles from "./magnet-select.module.css";

/**
 * 磁吸选择器：七颗圆片固定站位——中心一颗，正六边形六颗。
 * 点哪一颗，它就在自己的位置涨大；其余圆片被沿着「远离它」的方向推开。
 * 光标靠近时整簇朝光标轻偏，离开回正。
 */
const OPTIONS = ["中心", "设计", "代码", "动效", "品牌", "数据", "文案"];

/** 第 0 颗在中心；1–6 颗是正六边形的六个顶点（平顶，角度间隔 60°）。 */
const RING = [
  [-0.5, -0.866],
  [0.5, -0.866],
  [1, 0],
  [0.5, 0.866],
  [-0.5, 0.866],
  [-1, 0],
] as const;

export default function MagnetSelect({ params }: DemoProps) {
  const pull = Math.min(100, Math.max(0, Number(params.pull ?? 55)));
  const scale = params.size === "Small" ? 0.78 : 1;

  const [selected, setSelected] = useState(0);
  const [box, setBox] = useState(160);
  const [lean, setLean] = useState({ x: 0, y: 0 });
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reduced.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const target = node.parentElement ?? node;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      setBox(Math.max(140, Math.min(rect.width, rect.height)));
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const cluster = Math.max(140, Math.min(box || 320, 380));
  const big = Math.round(Math.min(80, Math.max(40, cluster * 0.21)) * scale);
  const small = Math.round(big * 0.72);
  const ringRadius = big * 0.86;
  const push = (pull / 100) * big * 0.38;

  const home = (index: number) =>
    index === 0 ? [0, 0] : [RING[index - 1][0] * ringRadius, RING[index - 1][1] * ringRadius];

  const selectedHome = home(selected);

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced.current || event.pointerType !== "mouse") return;
    const node = wrapRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy) || 1;
    const strength = Math.min(9, distance * 0.05);
    setLean({ x: (dx / distance) * strength, y: (dy / distance) * strength });
  }

  function handleLeave() {
    setLean({ x: 0, y: 0 });
  }

  function moveSelection(delta: number) {
    setSelected((current) => (current + delta + OPTIONS.length) % OPTIONS.length);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      moveSelection(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      moveSelection(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setSelected(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setSelected(OPTIONS.length - 1);
    }
  }

  return (
    <div
      className={styles.wrap}
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onKeyDown={handleKeyDown}
      role="radiogroup"
      aria-label="磁吸选择"
    >
      <div
        className={styles.cluster}
        style={{ inlineSize: `${cluster}px`, blockSize: `${cluster}px` }}
      >
        {OPTIONS.map((label, index) => {
          const isSelected = index === selected;
          const [hx, hy] = home(index);
          let x = hx;
          let y = hy;

          // 没有被选中的圆片，沿「从选中项指向自己」的方向让开。
          if (!isSelected) {
            const vx = hx - selectedHome[0];
            const vy = hy - selectedHome[1];
            const distance = Math.hypot(vx, vy) || 1;
            x += (vx / distance) * push;
            y += (vy / distance) * push;
          }

          const dimension = isSelected ? big : small;

          return (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={label}
              tabIndex={isSelected ? 0 : -1}
              className={styles.chip}
              data-selected={isSelected}
              onClick={() => setSelected(index)}
              style={{
                inlineSize: `${dimension}px`,
                blockSize: `${dimension}px`,
                marginInlineStart: `${-dimension / 2}px`,
                marginBlockStart: `${-dimension / 2}px`,
                zIndex: isSelected ? 3 : 1,
                transform: `translate(${x + lean.x}px, ${y + lean.y}px)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
