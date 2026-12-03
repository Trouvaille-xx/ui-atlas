"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./type-scramble.module.css";

const SAMPLES = ["把混乱变成秩序", "手感来自细节", "先让它动起来"];
const GLYPHS = "#$%&@*+=?/<>[]{}";
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function TypeScramble({ params }: DemoProps) {
  const speed = clamp(Number(params.speed ?? 55), 0, 100);
  const jitter = clamp(Number(params.jitter ?? 55), 0, 100);
  const [text, setText] = useState(SAMPLES[0]);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [shown, setShown] = useState<string[]>(() => [...SAMPLES[0]]);
  const [done, setDone] = useState(true);
  const raf = useRef(0);
  const reduced = useRef(false);

  const perChar = Math.round(260 - speed * 2.3);
  const flicker = Math.round(130 - jitter);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function play(source: string) {
    const chars = [...source];
    cancelAnimationFrame(raf.current);
    if (!chars.length) {
      setShown([]);
      setDone(true);
      return;
    }
    if (reduced.current) {
      setShown(chars);
      setDone(true);
      return;
    }
    setDone(false);
    const started = performance.now();
    const step = (now: number) => {
      const elapsed = now - started;
      const resolved = Math.floor(elapsed / perChar);
      const frame = Math.floor(elapsed / flicker);
      const next = chars.map((char, index) => {
        if (!char.trim()) return char;
        if (index < resolved) return char;
        return GLYPHS[(index * 7 + frame * 3) % GLYPHS.length];
      });
      setShown(next);
      if (resolved < chars.length) {
        raf.current = requestAnimationFrame(step);
      } else {
        setShown(chars);
        setDone(true);
      }
    };
    raf.current = requestAnimationFrame(step);
  }

  function change(next: string) {
    setText(next);
    play(next);
  }

  function nextSample() {
    const index = (sampleIndex + 1) % SAMPLES.length;
    setSampleIndex(index);
    change(SAMPLES[index]);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>解码</span>
        <span className={styles.state} aria-live="polite">
          {done ? "已归位" : "解析中"}
        </span>
      </div>

      <div className={styles.stage} aria-hidden="true">
        {shown.length ? (
          shown.map((char, index) => (
            <span
              key={index}
              className={styles.char}
              data-scrambled={!done && char !== text[index] && Boolean(char.trim())}
            >
              {char}
            </span>
          ))
        ) : (
          <span className={styles.placeholder}>输入一句话</span>
        )}
      </div>

      <div className={styles.controls}>
        <input
          className={styles.input}
          value={text}
          maxLength={24}
          onChange={(event) => change(event.target.value)}
          placeholder="输入一句话"
          aria-label="待解码的文字"
          spellCheck={false}
        />
        <button type="button" className={styles.button} onClick={() => play(text)}>
          重播
        </button>
        <button type="button" className={styles.button} onClick={nextSample}>
          示例
        </button>
      </div>
    </div>
  );
}
