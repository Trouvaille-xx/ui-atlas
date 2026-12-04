"use client";

import { useState } from "react";
import type { DemoProps } from "../types";
import styles from "./accordion-stack.module.css";

const CARDS = [
  { tag: "01", title: "Signal" },
  { tag: "02", title: "Motion" },
  { tag: "03", title: "Layout" },
  { tag: "04", title: "Type" },
  { tag: "05", title: "Play" },
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function AccordionStack({ params }: DemoProps) {
  const spread = clamp(Number(params.spread ?? 55), 0, 100);
  const stagger = clamp(Number(params.stagger ?? 55), 0, 100);
  const angle = 6 + spread * 0.24;
  const delay = 18 + stagger * 0.8;

  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState<number[]>(() => CARDS.map((_, index) => index));

  function raise(index: number) {
    setOrder((current) => [...current.filter((item) => item !== index), index]);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-hidden="true">
        <span>ACCORDION · STACK</span>
        <span>{`${String(order.length).padStart(2, "0")} CARDS`}</span>
      </div>

      <div className={`${styles.stage} ${open ? styles.open : ""}`} onClick={() => setOpen((value) => !value)}>
        {order.map((cardIndex, slot) => {
          const centered = slot - (CARDS.length - 1) / 2;
          const rotate = open ? centered * angle : 0;
          const shift = open ? centered * (6 + spread * 0.4) : 0;
          const offset = open ? Math.abs(centered) * 3 : (CARDS.length - 1 - slot) * 4;
          const scale = open ? 1 : 1 - (CARDS.length - 1 - slot) * 0.02;
          return (
            <button
              key={CARDS[cardIndex].tag}
              type="button"
              className={styles.card}
              data-top={slot === CARDS.length - 1}
              aria-label={`${CARDS[cardIndex].title}，抽到最上面`}
              style={{
                transform: `translate3d(calc(-50% + ${shift}px), ${offset}px, 0) rotate(${rotate}deg) scale(${scale})`,
                transitionDelay: `${(open ? slot : CARDS.length - 1 - slot) * delay}ms`,
                zIndex: slot + 1,
              }}
              onClick={(event) => {
                event.stopPropagation();
                if (!open) setOpen(true);
                else raise(cardIndex);
              }}
            >
              <span className={styles.tag}>{CARDS[cardIndex].tag}</span>
              <span className={styles.title}>{CARDS[cardIndex].title}</span>
              <span className={styles.rule} aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? "合拢" : "展开"}
      </button>
    </div>
  );
}
