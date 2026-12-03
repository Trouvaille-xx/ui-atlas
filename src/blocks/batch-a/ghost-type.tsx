"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./ghost-type.module.css";

const WORDS = [
  "交互设计",
  "交互反馈",
  "交互手势",
  "交互节奏",
  "动效曲线",
  "动效节奏",
  "输入体验",
  "输入反馈",
  "手势操作",
  "手势记忆",
  "无障碍设计",
  "组件图鉴",
  "排版节奏",
  "视觉层级",
  "反馈回路",
  "微交互",
  "过渡动画",
  "键盘操作",
  "焦点顺序",
  "触屏手势",
];

const START = "交";
const START_MATCHES = WORDS.filter((word) => word.startsWith(START)).slice(0, 3);

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function GhostType({ params }: DemoProps) {
  const suggest = clamp(Math.round(Number(params.suggest ?? 3)), 2, 4);
  const delay = clamp(Number(params.delay ?? 35), 0, 100);

  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [text, setText] = useState(START);
  const [ghost, setGhost] = useState("");
  const [options, setOptions] = useState(START_MATCHES.slice(0, 3));
  const [picked, setPicked] = useState<string | null>(null);
  const [ghostLeft, setGhostLeft] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef(0);

  useEffect(() => {
    window.clearTimeout(timerRef.current);
    setGhost("");
    timerRef.current = window.setTimeout(
      () => {
        const matches = text ? WORDS.filter((word) => word.startsWith(text) && word !== text) : [];
        setOptions(text ? matches.slice(0, suggest) : WORDS.slice(0, suggest));
        setGhost(matches.length ? matches[0].slice(text.length) : "");
      },
      delay * 6,
    );
    return () => window.clearTimeout(timerRef.current);
  }, [text, suggest, delay]);

  useEffect(() => {
    const node = measureRef.current;
    if (node) setGhostLeft(node.getBoundingClientRect().width);
  }, [text]);

  function accept() {
    if (!ghost) return false;
    const input = inputRef.current;
    if (input && input.selectionStart !== null && input.selectionStart !== text.length) return false;
    const next = text + ghost;
    setPicked(next);
    setText(next);
    setGhost("");
    setOptions([]);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(next.length, next.length));
    return true;
  }

  function choose(word: string) {
    setPicked(word);
    setText(word);
    setGhost("");
    setOptions([]);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab" || event.key === "ArrowRight" || event.key === "Enter") {
      if (accept()) event.preventDefault();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setGhost("");
    } else if (event.key === "ArrowDown" && options.length) {
      event.preventDefault();
      optionsRef.current?.querySelector("button")?.focus();
    }
  }

  const done = picked !== null && picked === text;

  return (
    <div className={styles.wrap}>
      <div
        className={styles.field}
        data-done={done}
        style={{ "--ghost-x": `${ghostLeft}px` } as React.CSSProperties}
      >
        <label className={styles.srOnly} htmlFor={`${uid}-input`}>
          输入词
        </label>
        <input
          id={`${uid}-input`}
          ref={inputRef}
          className={styles.input}
          type="text"
          value={text}
          placeholder="输入词…"
          autoComplete="off"
          spellCheck={false}
          aria-autocomplete="inline"
          onChange={(event) => {
            setText(event.target.value);
            setPicked(null);
            setGhost("");
          }}
          onKeyDown={handleKeyDown}
        />
        <span className={styles.ghost} aria-hidden="true">
          {ghost}
        </span>
        <span ref={measureRef} className={styles.measure} aria-hidden="true">
          {text || " "}
        </span>
      </div>

      <div ref={optionsRef} className={styles.options} role="group" aria-label="候选词">
        {options.length ? (
          options.map((word) => (
            <button
              key={word}
              type="button"
              className={styles.option}
              data-picked={picked === word}
              onClick={() => choose(word)}
            >
              {text && word.startsWith(text) ? (
                <>
                  <span className={styles.typed}>{text}</span>
                  {word.slice(text.length)}
                </>
              ) : (
                word
              )}
            </button>
          ))
        ) : (
          <span className={styles.empty} aria-hidden="true">
            ···
          </span>
        )}
      </div>

      <span className={styles.srOnly} aria-live="polite">
        {ghost ? `补全 ${ghost}` : ""}
      </span>
    </div>
  );
}
