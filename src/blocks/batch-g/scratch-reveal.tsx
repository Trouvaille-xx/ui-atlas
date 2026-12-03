"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./scratch-reveal.module.css";

const COLS = 28;
const ROWS = 16;
const TOTAL = COLS * ROWS;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function ScratchReveal({ params }: DemoProps) {
  const brush = clamp(Number(params.brush ?? 55), 0, 100);
  const auto = clamp(Number(params.auto ?? 50), 0, 100);
  const threshold = 25 + auto * 0.4;
  const radius = 1 + (brush / 100) * 3.2;

  const [scratched, setScratched] = useState<Set<number>>(() => new Set());
  const [revealed, setRevealed] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const percent = revealed ? 100 : Math.round((scratched.size / TOTAL) * 100);

  useEffect(() => {
    if (!revealed && (scratched.size / TOTAL) * 100 >= threshold) setRevealed(true);
  }, [scratched, revealed, threshold]);

  function scratchAt(clientX: number, clientY: number) {
    const node = rootRef.current;
    if (!node || revealed) return;
    const rect = node.getBoundingClientRect();
    const col = ((clientX - rect.left) / rect.width) * COLS;
    const row = ((clientY - rect.top) / rect.height) * ROWS;
    setScratched((previous) => {
      const next = new Set(previous);
      let changed = false;
      for (let r = Math.floor(row - radius); r <= Math.ceil(row + radius); r += 1) {
        if (r < 0 || r >= ROWS) continue;
        for (let c = Math.floor(col - radius); c <= Math.ceil(col + radius); c += 1) {
          if (c < 0 || c >= COLS) continue;
          if (Math.hypot(c + 0.5 - col, r + 0.5 - row) <= radius) {
            const index = r * COLS + c;
            if (!next.has(index)) {
              next.add(index);
              changed = true;
            }
          }
        }
      }
      return changed ? next : previous;
    });
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (revealed) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setDragging(true);
    scratchAt(event.clientX, event.clientY);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (draggingRef.current) scratchAt(event.clientX, event.clientY);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    setDragging(false);
  }

  function reset() {
    setScratched(new Set());
    setRevealed(false);
    draggingRef.current = false;
    setDragging(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setRevealed(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      reset();
    }
  }

  return (
    <div className={styles.root}>
      <div
        ref={rootRef}
        className={styles.board}
        role="group"
        tabIndex={0}
        aria-label="刮擦揭示：拖动刮开覆盖层，按 Enter 全部揭开"
        data-dragging={dragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.prize}>
          <span className={styles.prizeKicker}>恭喜</span>
          <h3 className={styles.prizeTitle}>
            你抽中了
            <br />
            一张空白页
          </h3>
          <span className={styles.prizeNote}>有效期至 12 月 31 日</span>
        </div>

        <div className={styles.foil} style={{ opacity: revealed ? 0 : 1 }} aria-hidden="true">
          {Array.from({ length: TOTAL }, (_, index) => (
            <span key={index} className={styles.cell} style={{ opacity: scratched.has(index) ? 0 : 1 }} />
          ))}
        </div>
      </div>

      <div className={styles.foot}>
        <span className={styles.percent} aria-live="polite">
          {revealed ? "已全部揭开" : `已刮开 ${percent}%`}
        </span>
        <button type="button" className={styles.reset} onClick={reset}>
          重置
        </button>
      </div>
    </div>
  );
}
