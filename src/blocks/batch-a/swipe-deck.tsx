"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./swipe-deck.module.css";

const CARDS = [
  { index: "01", kicker: "SIGNAL / NOISE", title: "信噪比", note: "把注意力留给真正会变的东西。" },
  { index: "02", kicker: "WHITE / SPACE", title: "留白", note: "空白不是没有内容，是让内容呼吸。" },
  { index: "03", kicker: "ECHO / LOOP", title: "回声", note: "一次反馈，应该能被下一次听见。" },
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function SwipeDeck({ params }: DemoProps) {
  const threshold = clamp(Number(params.threshold ?? 55), 0, 100);
  const tilt = clamp(Number(params.tilt ?? 55), 0, 100);
  const ratio = 0.15 + (threshold / 100) * 0.3;
  const maxTilt = 2 + (tilt / 100) * 12;

  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState<-1 | 0 | 1>(0);
  const activeRef = useRef(0);
  const leavingRef = useRef(false);
  const dragRef = useRef(0);
  const widthRef = useRef(1);
  const startRef = useRef(0);
  const timerRef = useRef(0);
  const reducedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      window.clearTimeout(timerRef.current);
    };
  }, []);

  function advance(dir: -1 | 1) {
    const next = (activeRef.current + (dir === -1 ? 1 : -1) + CARDS.length) % CARDS.length;
    activeRef.current = next;
    leavingRef.current = false;
    dragRef.current = 0;
    setActive(next);
    setDrag(0);
    setLeaving(0);
  }

  function launch(dir: -1 | 1) {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(dir);
    setDragging(false);
    if (reducedRef.current) {
      advance(dir);
      return;
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => advance(dir), 280);
  }

  function handleDown(event: React.PointerEvent<HTMLDivElement>) {
    if (leavingRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    widthRef.current = event.currentTarget.getBoundingClientRect().width || 1;
    startRef.current = event.clientX;
    dragRef.current = 0;
    setDragging(true);
  }

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const next = clamp((event.clientX - startRef.current) / widthRef.current, -1.2, 1.2);
    dragRef.current = next;
    setDrag(next);
  }

  function handleUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    const traveled = dragRef.current;
    if (Math.abs(traveled) > ratio) launch(traveled < 0 ? -1 : 1);
    else {
      dragRef.current = 0;
      setDrag(0);
    }
  }

  function handleCancel(event: React.PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = 0;
    setDragging(false);
    setDrag(0);
  }

  function jump(index: number) {
    if (leavingRef.current || index === activeRef.current) return;
    activeRef.current = index;
    dragRef.current = 0;
    setActive(index);
    setDrag(0);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      launch(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      launch(1);
    }
  }

  return (
    <div
      className={styles.deck}
      role="group"
      aria-roledescription="卡片堆"
      aria-label="可滑动卡片"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        className={styles.stack}
        data-dragging={dragging}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleCancel}
      >
        {CARDS.map((card, index) => {
          const rel = (index - active + CARDS.length) % CARDS.length;
          const top = rel === 0;
          // 下面两张往两侧错开、逐层下沉，让叠放关系一眼可见
          const stackShift = rel === 1 ? -2.2 : rel === 2 ? 2.2 : 0;
          const stackLift = rel === 1 ? 0.85 : rel === 2 ? 1.7 : 0;
          const stackRotate = 0;
          const shift = top ? (leaving !== 0 ? leaving * 150 : drag * 100) : stackShift - drag * 6;
          const rotate = top ? (leaving !== 0 ? leaving * maxTilt : drag * maxTilt) : stackRotate;
          const lift = top ? -Math.abs(drag) * 4 : stackLift;
          const scale = top ? (dragging ? 1.02 : 1) : rel === 1 ? 0.955 : 0.91;
          const transition =
            top && dragging
              ? "none"
              : top && leaving !== 0
                ? "transform 260ms cubic-bezier(0.4, 0, 0.7, 0.3), opacity 180ms ease"
                : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease";

          return (
            <article
              key={card.title}
              className={styles.card}
              data-top={top}
              aria-hidden={!top}
              style={{
                transform: `translate3d(${shift}%, ${lift}${top ? "px" : "rem"}, 0) rotate(${rotate}deg) scale(${scale})`,
                opacity: top && leaving !== 0 ? 0 : rel === 0 ? 1 : rel === 1 ? 0.94 : 0.86,
                transition,
                zIndex: CARDS.length - rel,
              }}
            >
              <div className={styles.cardTop}>
                <span className={styles.index}>{card.index}</span>
                <span className={styles.kicker}>{card.kicker}</span>
              </div>
              <h3 className={styles.title}>{card.title}</h3>
              <p className={styles.note}>{card.note}</p>
              <span className={styles.watermark} aria-hidden="true">
                {card.index}
              </span>
            </article>
          );
        })}
      </div>

      <div className={styles.dots} role="group" aria-label="卡片位置">
        {CARDS.map((card, index) => (
          <button key={card.title} type="button" className={styles.dot} data-active={index === active} aria-label={`第 ${index + 1} 张：${card.title}`} aria-current={index === active} onClick={() => jump(index)} />
        ))}
      </div>

      <span className={styles.srOnly} aria-live="polite">{`第 ${active + 1} 张，共 ${CARDS.length} 张，${CARDS[active].title}`}</span>
    </div>
  );
}
