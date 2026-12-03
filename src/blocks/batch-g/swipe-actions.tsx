"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./swipe-actions.module.css";

const ROWS = [
  { title: "设计评审", meta: "今天 10:30" },
  { title: "周报草稿", meta: "昨天" },
  { title: "权限申请", meta: "周二" },
  { title: "品牌手册", meta: "上周" },
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function SwipeActions({ params }: DemoProps) {
  const threshold = clamp(Number(params.threshold ?? 55), 0, 100);
  const width = clamp(Number(params.width ?? 55), 0, 100);
  const actionRatio = 0.34 + width * 0.003;
  const thresholdRatio = actionRatio * (0.35 + threshold * 0.004);

  const [open, setOpen] = useState(-1);
  const [drag, setDrag] = useState<{ index: number; offset: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const dragRef = useRef<{ index: number; startX: number; base: number; width: number; moved: boolean } | null>(null);
  const offsetRef = useRef(0);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>, index: number) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const base = open === index ? -actionRatio : 0;
    if (open !== -1 && open !== index) setOpen(-1);
    dragRef.current = {
      index,
      startX: event.clientX,
      base,
      width: event.currentTarget.getBoundingClientRect().width || 1,
      moved: false,
    };
    offsetRef.current = base;
    setDragging(true);
    setDrag({ index, offset: base });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const info = dragRef.current;
    if (!info) return;
    const dx = (event.clientX - info.startX) / info.width;
    if (!info.moved && Math.abs(dx) > 0.012) info.moved = true;
    let next = clamp(info.base + dx, -(actionRatio + 0.08), 0.05);
    if (next < -actionRatio) next = -actionRatio - (-next - actionRatio) * 0.3;
    offsetRef.current = next;
    setDrag({ index: info.index, offset: next });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const info = dragRef.current;
    if (!info) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setDragging(false);
    setDrag(null);
    if (!info.moved) {
      if (open === info.index) setOpen(-1);
      return;
    }
    if (offsetRef.current <= -thresholdRatio) setOpen(info.index);
    else setOpen(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>, index: number) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setOpen(index);
      requestAnimationFrame(() => rowRefs.current[index]?.querySelector("button")?.focus());
    } else if (event.key === "ArrowRight" || event.key === "Escape") {
      event.preventDefault();
      setOpen(-1);
    }
  }

  function handleRowKeyDown(event: React.KeyboardEvent<HTMLDivElement>, index: number) {
    if (event.key === "Escape" || event.key === "ArrowRight") {
      event.preventDefault();
      setOpen(-1);
      rowRefs.current[index]?.querySelector<HTMLElement>('[role="button"]')?.focus();
    }
  }

  function run(action: string, index: number) {
    setStatus(`${action} · ${ROWS[index].title}`);
    setOpen(-1);
  }

  function offsetFor(index: number) {
    if (drag && drag.index === index) return drag.offset;
    return open === index ? -actionRatio : 0;
  }

  return (
    <div className={styles.root} role="list" aria-label="可滑动操作的任务列表">
      <div className={styles.list}>
        {ROWS.map((row, index) => {
          const offset = offsetFor(index);
          return (
            <div
              key={row.title}
              ref={(node) => {
                rowRefs.current[index] = node;
              }}
              className={styles.row}
              role="listitem"
              onKeyDown={(event) => handleRowKeyDown(event, index)}
            >
              <div className={styles.actions} style={{ inlineSize: `${actionRatio * 100}%` }}>
                <button type="button" tabIndex={open === index ? 0 : -1} onClick={() => run("编辑", index)}>
                  编辑
                </button>
                <button type="button" tabIndex={open === index ? 0 : -1} onClick={() => run("删除", index)}>
                  删除
                </button>
              </div>
              <div
                className={styles.front}
                role="button"
                tabIndex={0}
                aria-label={`${row.title}，左滑或按左方向键展开操作`}
                data-open={open === index}
                style={{
                  transform: `translate3d(${offset * 100}%, 0, 0)`,
                  transition: dragging ? "none" : "transform 380ms cubic-bezier(0.22, 1.2, 0.36, 1)",
                }}
                onPointerDown={(event) => handlePointerDown(event, index)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className={styles.title}>{row.title}</span>
                <span className={styles.meta}>{row.meta}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.foot} aria-live="polite">
        {status ?? "—"}
      </div>
    </div>
  );
}
