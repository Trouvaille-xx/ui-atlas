"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./jelly-toggle.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function JellyToggle({ params }: DemoProps) {
  const squash = clamp(Number(params.squash ?? 55), 0, 100);
  const spring = clamp(Number(params.spring ?? 55), 0, 100);
  const [on, setOn] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const timer = useRef(0);

  const duration = Math.round(520 - spring * 3.2);
  const pressScale = (1 - (squash / 100) * 0.16).toFixed(3);
  const stretch = (1 + (squash / 100) * 0.42).toFixed(3);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function toggle() {
    setOn((current) => !current);
    setPulsing(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPulsing(false), duration + 80);
  }

  const style = {
    "--dur": `${duration}ms`,
    "--press": pressScale,
    "--stretch": stretch,
  } as CSSProperties;

  return (
    <div className={styles.wrap} style={style}>
      <div className={styles.head}>
        <span className={styles.kicker}>通知</span>
        <span className={styles.state} aria-live="polite">{on ? "已开启" : "已关闭"}</span>
      </div>

      <div className={styles.body}>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="消息通知"
          className={styles.toggle}
          data-on={on}
          data-pressed={pressed}
          data-pulsing={pulsing}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
          onClick={toggle}
          onKeyDown={(event) => {
            if (event.key === " " || event.key === "Enter") setPressed(true);
          }}
          onKeyUp={() => setPressed(false)}
        >
          <span className={styles.capsule}>
            <span className={styles.knob} aria-hidden="true" />
          </span>
        </button>
        <p className={styles.caption}>{on ? "开" : "关"}</p>
      </div>
    </div>
  );
}
