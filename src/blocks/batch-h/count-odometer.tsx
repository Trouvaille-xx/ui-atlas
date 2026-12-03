"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./count-odometer.module.css";

const TARGETS = [4820, 15960, 7364, 20480, 9480];
const DIGITS = 5;
const STRIP = Array.from({ length: 80 }, (_, index) => index % 10);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function digitsOf(value: number) {
  return String(value).padStart(DIGITS, "0").split("").map(Number);
}

export default function CountOdometer({ params }: DemoProps) {
  const durationParam = clamp(Number(params.duration ?? 55), 0, 100);
  const staggerParam = clamp(Number(params.stagger ?? 55), 0, 100);
  const [targetIndex, setTargetIndex] = useState(0);
  const [positions, setPositions] = useState<number[]>(() => digitsOf(TARGETS[0]));
  const [animating, setAnimating] = useState(false);
  const timers = useRef<number[]>([]);
  const reduced = useRef(false);

  const baseDuration = Math.round(900 - durationParam * 6);
  const columnDelay = Math.round((staggerParam / 100) * 130);
  const totalDuration = baseDuration + columnDelay * (DIGITS - 1);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function next() {
    const nextIndex = (targetIndex + 1) % TARGETS.length;
    const target = digitsOf(TARGETS[nextIndex]);
    setTargetIndex(nextIndex);
    if (reduced.current) {
      setPositions(target);
      setAnimating(false);
      return;
    }
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setAnimating(true);
    setPositions((current) =>
      current.map((pos, index) => {
        const delta = (target[index] - (pos % 10) + 10) % 10;
        return pos + 10 + delta;
      }),
    );
    timers.current.push(
      window.setTimeout(() => {
        setPositions((current) => current.map((pos) => pos % 10));
        setAnimating(false);
      }, totalDuration + 90),
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>计数</span>
        <span className={styles.target}>目标 {TARGETS[targetIndex].toLocaleString("en-US")}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.counter} aria-hidden="true">
          {positions.map((pos, index) => (
            <span className={styles.column} key={index}>
              <span
                className={styles.strip}
                style={
                  {
                    transform: `translateY(-${pos}em)`,
                    transition: animating
                      ? `transform ${baseDuration}ms cubic-bezier(0.22, 1.18, 0.3, 1) ${
                          (DIGITS - 1 - index) * columnDelay
                        }ms`
                      : "none",
                  } as CSSProperties
                }
              >
                {STRIP.map((digit, tick) => (
                  <span className={styles.digit} key={tick}>{digit}</span>
                ))}
              </span>
            </span>
          ))}
        </div>
        <p className={styles.status} role="status">
          当前显示 {TARGETS[targetIndex].toLocaleString("en-US")}
        </p>
      </div>

      <div className={styles.foot}>
        <button type="button" className={styles.button} onClick={next}>
          换一个数
        </button>
      </div>
    </div>
  );
}
