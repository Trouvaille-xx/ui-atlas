"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./accordion-peek.module.css";

const ITEMS = [
  { title: "设计评审", meta: "周三 14:00", detail: "确认首页的信息层级与动效节奏，带上两版对比稿，重点看首屏。" },
  { title: "组件走查", meta: "周四 10:30", detail: "检查按钮与表单在窄屏下的点击热区、焦点顺序和错误提示。" },
  { title: "发布检查", meta: "周五 16:00", detail: "核对变更日志、灰度范围与回滚方案，确认负责人到岗。" },
  { title: "复盘记录", meta: "下周一", detail: "把本周的返工点、决策理由和遗留问题各写三条，归档到文档。" },
];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function AccordionPeek({ params }: DemoProps) {
  const expand = clamp(Number(params.expand ?? 55), 0, 100);
  const delay = clamp(Number(params.delay ?? 40), 0, 100);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const timer = useRef(0);
  const panelId = useId();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const active = pinned ?? hovered;
  const delayMs = Math.round((delay / 100) * 320);
  const grow = (1 + (expand / 100) * 0.06).toFixed(3);
  const shrink = (1 - (expand / 100) * 0.022).toFixed(3);
  const shift = (0.25 + (expand / 100) * 0.55).toFixed(2);
  const style = { "--grow": grow, "--shrink": shrink, "--shift": `${shift}rem` } as CSSProperties;

  function enter(index: number) {
    if (pinned !== null) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHovered(index), delayMs);
  }

  function leave() {
    window.clearTimeout(timer.current);
    if (pinned === null) setHovered(null);
  }

  function toggle(index: number) {
    window.clearTimeout(timer.current);
    setPinned((current) => (current === index ? null : index));
    setHovered(null);
  }

  return (
    <div className={styles.wrap} style={style}>
      <div className={styles.head}>
        <span className={styles.kicker}>列表</span>
        <span className={styles.state} aria-live="polite">
          {pinned !== null ? "已固定" : active !== null ? "预览中" : `${ITEMS.length} 项`}
        </span>
      </div>

      <div className={styles.list} data-active={active !== null}>
        {ITEMS.map((item, index) => {
          const isActive = active === index;
          return (
            <button
              key={item.title}
              type="button"
              className={styles.row}
              data-active={isActive}
              data-pinned={pinned === index}
              aria-expanded={isActive}
              aria-controls={panelId}
              onPointerEnter={() => enter(index)}
              onPointerLeave={leave}
              onFocus={() => {
                if (pinned === null) setHovered(index);
              }}
              onBlur={leave}
              onClick={() => toggle(index)}
            >
              <span className={styles.title}>{item.title}</span>
              <span className={styles.meta}>{item.meta}</span>
              <span className={styles.pin} aria-hidden="true" />
            </button>
          );
        })}

        <div
          className={styles.panel}
          id={panelId}
          role="region"
          aria-label="预览详情"
          aria-hidden={active === null}
          data-open={active !== null}
          data-last={active === ITEMS.length - 1}
          style={{ "--i": active ?? 0 } as CSSProperties}
        >
          {active !== null ? (
            <>
              <span className={styles.panelMeta}>{ITEMS[active].meta}</span>
              <p className={styles.panelText}>{ITEMS[active].detail}</p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
