"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./scroll-reveal.module.css";

const SECTIONS = [
  "先看见标题，再看见标题下面那一行小字，最后才轮到正文。注意力就是这样被一层层带进去的。",
  "滚动不是翻页，是把注意力往下送。每往下一点，应该有一件新的事情发生。",
  "每一段都应该比上一段更靠近结论，读者不该在同一层意思里来回打转。",
  "留白不是空着，是让眼睛歇一会儿。字与字之间也需要呼吸的地方。",
  "节奏慢下来，信息才跟得上。太快的内容，其实没有被真正读到。",
  "一个好的长度，是让人愿意再往下看一段，而不是想着什么时候结束。",
  "到了结尾，前面的句子应该能连成一句话。如果连不成，说明中间还有可以删掉的东西。",
  "最后一块落定，这一页才算读完。此刻页面安静下来，只剩下刚刚看过的东西。",
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function ScrollReveal({ params }: DemoProps) {
  const stagger = clamp(Number(params.stagger ?? 55), 0, 100);
  const travel = clamp(Number(params.travel ?? 55), 0, 100);

  const scroller = useRef<HTMLDivElement | null>(null);
  const items = useRef<Array<HTMLParagraphElement | null>>([]);
  const [visible, setVisible] = useState(2);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const measure = () => {
      const max = node.scrollHeight - node.clientHeight;
      const nextProgress = max > 0 ? clamp(node.scrollTop / max, 0, 1) : 0;
      let count = 0;
      items.current.forEach((item, index) => {
        if (item && item.offsetTop < node.scrollTop + node.clientHeight * 0.66) {
          count = index + 1;
        }
      });
      setVisible(count);
      setProgress(nextProgress);
      setDone(nextProgress > 0.985);
    };
    measure();
    node.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      node.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const node = scroller.current;
    if (!node) return;
    const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    const page = node.clientHeight * 0.82;
    if (event.key === "PageDown") {
      event.preventDefault();
      node.scrollBy({ top: page, behavior: smooth });
    } else if (event.key === "PageUp") {
      event.preventDefault();
      node.scrollBy({ top: -page, behavior: smooth });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      node.scrollBy({ top: 36, behavior: smooth });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      node.scrollBy({ top: -36, behavior: smooth });
    } else if (event.key === "Home") {
      event.preventDefault();
      node.scrollTo({ top: 0, behavior: smooth });
    } else if (event.key === "End") {
      event.preventDefault();
      node.scrollTo({ top: node.scrollHeight, behavior: smooth });
    }
  }

  return (
    <div className={styles.wrap}>
      <div
        className={styles.scroller}
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="滚动浮现示例"
        onKeyDown={handleKeyDown}
      >
        <div className={styles.track}>
          {SECTIONS.map((text, index) => (
            <p
              key={text}
              ref={(node) => {
                items.current[index] = node;
              }}
              className={styles.item}
              data-shown={index < visible}
              style={
                {
                  "--travel": `${0.25 + (travel / 100) * 1.15}rem`,
                  transitionDelay: `${Math.round(Math.min(index, 5) * stagger * 0.85)}ms`,
                } as CSSProperties
              }
            >
              <span className={styles.index} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {text}
            </p>
          ))}
          <div className={styles.end} data-shown={done}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m4 12.5 5 5L20 6.5" />
            </svg>
            已读完
          </div>
        </div>
      </div>

      <div className={styles.rail} aria-hidden="true">
        <span className={styles.railTrack}>
          <span
            className={styles.railFill}
            style={{ transform: `scaleY(${Math.max(progress, 0.015)})` }}
          />
        </span>
        <span className={styles.doneMark} data-shown={done}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m4 12.5 5 5L20 6.5" />
          </svg>
        </span>
      </div>
    </div>
  );
}
