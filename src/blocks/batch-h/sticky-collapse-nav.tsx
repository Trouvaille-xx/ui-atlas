"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./sticky-collapse-nav.module.css";

const SECTIONS = [
  {
    id: "start",
    label: "起步",
    title: "先把入口收起来",
    body: [
      "顶部导航在页面往下走时慢慢收紧，只留下一条细线，把空间还给内容。",
      "往上回到顶部附近，它又展开成完整的入口，随时可以切换章节。",
      "细条的宽度并不随内容变化，页面的骨架因此保持稳定。",
    ],
  },
  {
    id: "rhythm",
    label: "节奏",
    title: "用滚动讲节奏",
    body: [
      "滚动不是单纯的位移，它决定了读者每一眼看到什么。",
      "章节之间留出呼吸，让上一段停住，再引出下一段。",
      "滚动速度变了，节奏也跟着松紧，读起来才不累。",
    ],
  },
  {
    id: "feedback",
    label: "反馈",
    title: "让位置有回应",
    body: [
      "细条上的进度随滚动前进，当前位置始终有据可查。",
      "导航项跟着章节亮起，不必回到顶部也知道自己在哪。",
      "细条上的进度只占一点点空间，却不打断阅读。",
    ],
  },
  {
    id: "handoff",
    label: "交付",
    title: "收尾要干净",
    body: [
      "最后一屏落下后，导航仍然可以把你带回开头。",
      "滚动到底时，所有入口与进度都停在恰好的位置。",
      "再点一次入口，页面安静地回到开头，像翻回第一页。",
    ],
  },
];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function StickyCollapseNav({ params }: DemoProps) {
  const collapse = clamp(Number(params.collapse ?? 55), 0, 100);
  const showProgress = Number(params.progress ?? 1) >= 1;
  const scroller = useRef<HTMLDivElement | null>(null);
  const sections = useRef<Record<string, HTMLElement | null>>({});
  const reduced = useRef(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function onScroll() {
    const node = scroller.current;
    if (!node) return;
    const top = node.scrollTop;
    const max = node.scrollHeight - node.clientHeight;
    setProgress(max > 0 ? clamp(top / max, 0, 1) : 0);
    setCollapsed(top > 22);
    let current = 0;
    SECTIONS.forEach((section, index) => {
      const element = sections.current[section.id];
      if (element && element.offsetTop - 52 <= top + 10) current = index;
    });
    setActive(current);
  }

  function goTo(id: string) {
    const node = scroller.current;
    const target = sections.current[id];
    if (!node || !target) return;
    node.scrollTo({
      top: Math.max(0, target.offsetTop - 12),
      behavior: reduced.current ? "auto" : "smooth",
    });
  }

  const scale = 1 - (collapse / 100) * 0.62;
  const style = {
    "--scale": (collapsed ? scale : 1).toFixed(3),
    "--progress": progress.toFixed(4),
  } as CSSProperties;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>章节</span>
        <span className={styles.percent}>{Math.round(progress * 100)}%</span>
      </div>

      <div className={styles.panel} style={style}>
        <div className={styles.nav} data-collapsed={collapsed}>
          <div className={styles.navBg} aria-hidden="true">
            {showProgress ? <span className={styles.navFill} /> : null}
          </div>
          <div className={styles.navItems}>
            {SECTIONS.map((section, index) => (
              <button
                key={section.id}
                type="button"
                className={styles.navItem}
                data-active={index === active}
                aria-current={index === active ? "true" : undefined}
                onClick={() => goTo(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={styles.scroller}
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="章节内容"
          onScroll={onScroll}
        >
          <div className={styles.content}>
            {SECTIONS.map((section) => (
              <section
                key={section.id}
                className={styles.section}
                ref={(node) => {
                  sections.current[section.id] = node;
                }}
              >
                <h3 className={styles.title}>{section.title}</h3>
                {section.body.map((paragraph) => (
                  <p className={styles.paragraph} key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
