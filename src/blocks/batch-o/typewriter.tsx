"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./typewriter.module.css";

const LIMIT = 26;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function Typewriter({ params }: DemoProps) {
  const strike = clamp(Number(params.strike ?? 55), 0, 100);
  const speed = clamp(Number(params.speed ?? 55), 0, 100);
  const [lines, setLines] = useState<string[]>([""]);
  const [hit, setHit] = useState(0);
  const [bell, setBell] = useState(0);
  const timer = useRef(0);
  const field = useRef<HTMLDivElement | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => window.clearTimeout(timer.current);
  }, []);

  function append(char: string) {
    setLines((prev) => {
      const next = [...prev];
      const index = next.length - 1;
      if (char === "Enter") {
        if (next.length < 8) next.push("");
        return next;
      }
      if (char === "Backspace") {
        const line = [...next[index]];
        if (line.length > 0) {
          next[index] = line.slice(0, -1).join("");
        } else if (next.length > 1) {
          next.pop();
        }
        return next;
      }
      if (char.length !== 1) return prev;
      const line = [...next[index]];
      if (line.length >= LIMIT) {
        if (next.length < 8) next.push(char);
        setBell((value) => value + 1);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setBell(0), 450);
      } else {
        next[index] = line.join("") + char;
      }
      return next;
    });
    setHit((value) => value + 1);
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      append("Enter");
    } else if (event.key === "Backspace") {
      event.preventDefault();
      append("Backspace");
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      append(event.key);
    }
  }

  const text = lines.map((line) => line).join("\n");
  const lastLine = lines[lines.length - 1];

  return (
    <div className={styles.wrap} style={{ "--hit": `${0.4 + strike / 100}`, "--dur": `${Math.round(300 - speed * 1.8)}ms` } as React.CSSProperties}>
      <div className={styles.head}>
        <span className={styles.kicker}>打字机</span>
        <span className={styles.state} aria-live="polite">{lines.join("\n").length} 字</span>
      </div>
      <div
        ref={field}
        className={styles.machine}
        role="textbox"
        tabIndex={0}
        aria-label="打字机，直接在键盘上输入"
        aria-multiline="true"
        onClick={() => field.current?.focus()}
        onKeyDown={handleKey}
      >
        <span className={styles.hammerWrap} aria-hidden="true">
          <span key={`hammer-${hit}`} className={styles.hammer} />
        </span>
        <span className={styles.bell} key={`bell-${bell}`} data-on={bell > 0} aria-hidden="true" />
        <span className={styles.platen} aria-hidden="true" />
        <span key={`paper-${hit}`} className={styles.paper}>
          <span className={styles.typed}>{text || "在键盘上打字"}</span>
          <span className={styles.caret} aria-hidden="true" />
        </span>
        <span className={styles.carriage} aria-hidden="true" style={{ transform: `translateX(${Math.min(lastLine.length * 2.1, 88)}%)` }} />
      </div>
    </div>
  );
}
