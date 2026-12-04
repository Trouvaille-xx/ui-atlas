"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./split-flap.module.css";

const WORDS = ["CANVAS", "MOTION", "SPRING", "DESIGN"];
const LENGTH = WORDS[0].length;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function SplitFlap({ params }: DemoProps) {
  const delay = clamp(Number(params.delay ?? 55), 0, 100);
  const flip = clamp(Number(params.flip ?? 55), 0, 100);
  const duration = 240 + flip * 2.6;
  const step = 18 + delay;
  const total = duration + step * (LENGTH - 1) + 60;

  const [word, setWord] = useState(0);
  const [from, setFrom] = useState(WORDS[0]);
  const [to, setTo] = useState(WORDS[0]);
  const [running, setRunning] = useState(false);

  const timer = useRef(0);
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
      window.clearTimeout(timer.current);
    };
  }, []);

  function advance() {
    if (running) return;
    const next = (word + 1) % WORDS.length;
    const target = WORDS[next];
    if (reducedRef.current) {
      setWord(next);
      setFrom(target);
      setTo(target);
      return;
    }
    setFrom(WORDS[word]);
    setTo(target);
    setRunning(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setWord(next);
      setFrom(target);
      setTo(target);
      setRunning(false);
    }, total);
  }

  return (
    <div className={styles.wrap} onKeyDown={(event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        advance();
      }
    }}>
      <div className={styles.hud} aria-hidden="true">
        <span>SPLIT · FLAP</span>
        <span>{`${String(word + 1).padStart(2, "0")} / ${String(WORDS.length).padStart(2, "0")}`}</span>
      </div>

      <div className={styles.board} aria-hidden="true">
        {Array.from({ length: LENGTH }, (_, index) => (
          <span
            key={index}
            className={styles.cell}
            data-run={running}
            style={{ "--i": index, "--dur": duration, "--step": step } as CSSProperties}
          >
            <span className={`${styles.half} ${styles.top} ${styles.topOld}`}>
              <span className={styles.glyph}>{from[index]}</span>
            </span>
            <span className={`${styles.half} ${styles.top} ${styles.topNew}`}>
              <span className={styles.glyph}>{to[index]}</span>
            </span>
            <span className={`${styles.half} ${styles.bottom} ${styles.bottomOld}`}>
              <span className={styles.glyph}>{from[index]}</span>
            </span>
            <span className={`${styles.half} ${styles.bottom} ${styles.bottomNew}`}>
              <span className={styles.glyph}>{to[index]}</span>
            </span>
            <span className={styles.seam} />
          </span>
        ))}
      </div>

      <div className={styles.foot}>
        <span className={styles.srOnly} aria-live="polite">{WORDS[word]}</span>
        <button type="button" className={styles.next} onClick={advance}>
          下一个词
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
