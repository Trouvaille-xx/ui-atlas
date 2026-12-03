"use client";

import { useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./sheet-drawer.module.css";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const OPTIONS = ["只看已发布", "本月新增", "含草稿"];

export default function SheetDrawer({ params }: DemoProps) {
  const snap = clamp(Math.round(Number(params.snap ?? 3)), 2, 3);
  const friction = clamp(Number(params.friction ?? 45), 0, 100);

  const ratios = snap === 3 ? [0.2, 0.62, 0.95] : [0.2, 0.95];
  const [level, setLevel] = useState(0);
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const [picked, setPicked] = useState<string[]>(OPTIONS.slice(0, 1));

  const frame = useRef<HTMLDivElement | null>(null);
  const start = useRef({ y: 0, ratio: ratios[0], height: 1 });
  const dragRef = useRef<number | null>(null);
  const uid = useId();

  const safeLevel = Math.min(level, ratios.length - 1);
  const ratio = dragRatio ?? ratios[safeLevel];
  const progress = (ratio - ratios[0]) / (ratios[ratios.length - 1] - ratios[0] || 1);
  const bodyVisible = progress > 0.12;
  const sheetId = `${uid}-panel`;

  function open() {
    setLevel(1);
  }
  function close() {
    setLevel(0);
  }

  function toggleOption(option: string) {
    setPicked((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  }
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const node = frame.current;
    if (!node) return;
    start.current = { y: event.clientY, ratio, height: node.clientHeight || 1 };
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = ratio;
    setDragRatio(ratio);
    event.preventDefault();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current === null) return;
    const damp = 1 - (friction / 100) * 0.55;
    const moved = ((event.clientY - start.current.y) / start.current.height) * damp;
    const next = clamp(
      start.current.ratio - moved,
      ratios[0],
      ratios[ratios.length - 1],
    );
    dragRef.current = next;
    setDragRatio(next);
  }

  function handlePointerUp() {
    const current = dragRef.current;
    dragRef.current = null;
    setDragRatio(null);
    if (current === null) return;
    let nearest = 0;
    let best = Infinity;
    ratios.forEach((value, index) => {
      const distance = Math.abs(value - current);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    setLevel(nearest);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      setLevel((current) =>
        clamp(current + (event.key === "ArrowUp" ? 1 : -1), 0, ratios.length - 1),
      );
    } else if (event.key === "Escape") {
      close();
    }
  }

  const sheetStyle = {
    transform: `translateY(${((1 - ratio) * 100).toFixed(2)}%)`,
  } as CSSProperties;

  return (
    <div className={styles.frame} ref={frame}>
      <div className={styles.page} aria-hidden="true">
        <span className={styles.pageKicker}>附近</span>
        <span className={styles.pageTitle} />
        <span className={styles.line} style={{ inlineSize: "84%" }} />
        <span className={styles.line} style={{ inlineSize: "66%" }} />
        <div className={styles.pageChips}>
          <span />
          <span />
          <span />
        </div>
        <span className={styles.line} style={{ inlineSize: "74%" }} />
        <span className={styles.line} style={{ inlineSize: "48%" }} />
      </div>

      <button
        type="button"
        className={styles.trigger}
        aria-expanded={safeLevel > 0}
        aria-controls={sheetId}
        onClick={open}
      >
        打开抽屉
      </button>

      <div
        className={styles.backdrop}
        aria-hidden="true"
        style={{
          opacity: 0.05 + progress * 0.38,
          pointerEvents: ratio > ratios[0] + 0.05 ? "auto" : "none",
        }}
        onClick={close}
      />

      <section className={styles.sheet} id={sheetId} style={sheetStyle} data-dragging={dragRatio !== null}>
        <div
          className={styles.handle}
          role="slider"
          tabIndex={0}
          aria-label="抽屉高度"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={ratios.length - 1}
          aria-valuenow={safeLevel}
          aria-valuetext={`${safeLevel + 1} / ${ratios.length} 档`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
        >
          <span className={styles.grip} aria-hidden="true" />
        </div>

        <div className={styles.body} style={{ opacity: bodyVisible ? 1 : 0, pointerEvents: bodyVisible ? "auto" : "none" }}>
          <div className={styles.head}>
            <span className={styles.title}>筛选</span>
            <button type="button" className={styles.close} onClick={close} aria-label="收起抽屉">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div className={styles.options}>
            {OPTIONS.map((option) => {
              const active = picked.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  className={styles.option}
                  data-active={active}
                  aria-pressed={active}
                  onClick={() => toggleOption(option)}
                >
                  <span className={styles.mark} aria-hidden="true" />
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
