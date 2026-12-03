"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./hold-record.module.css";

const MIN_MS = 500;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Phase = "idle" | "recording" | "short" | "saved";

export default function HoldRecord({ params }: DemoProps) {
  const bars = clamp(Math.round(Number(params.bars ?? 18)), 12, 32);
  const gain = clamp(Number(params.gain ?? 60), 0, 100);
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [savedMs, setSavedMs] = useState(0);
  const [tick, setTick] = useState(0);
  const raf = useRef(0);
  const startedAt = useRef(0);
  const lastTick = useRef(0);
  const phaseRef = useRef<Phase>("idle");
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function setStage(next: Phase) {
    phaseRef.current = next;
    setPhase(next);
  }

  function begin() {
    if (phaseRef.current === "recording") return;
    setStage("recording");
    setElapsed(0);
    startedAt.current = performance.now();
    lastTick.current = 0;
    const loop = (now: number) => {
      setElapsed(now - startedAt.current);
      if (!reduced.current && now - lastTick.current > 60) {
        lastTick.current = now;
        setTick((value) => value + 1);
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  }

  function end() {
    if (phaseRef.current !== "recording") return;
    cancelAnimationFrame(raf.current);
    const ms = performance.now() - startedAt.current;
    setElapsed(ms);
    if (ms < MIN_MS) {
      setStage("short");
      setSavedMs(0);
    } else {
      setStage("saved");
      setSavedMs(ms);
    }
  }

  const live = phase === "recording";
  const amplitude = live ? 0.3 + (gain / 100) * 0.7 : 0.14 + (gain / 100) * 0.16;
  const heights = Array.from({ length: bars }, (_, index) => {
    if (live) {
      const wave = (Math.sin(tick * 0.55 + index * 0.85) + 1) / 2;
      return 0.12 + amplitude * (0.3 + 0.7 * wave);
    }
    if (phase === "saved") {
      const wave = (Math.sin(index * 1.3 + 0.7) + 1) / 2;
      return 0.12 + amplitude * (0.35 + 0.65 * wave);
    }
    return 0.1 + (gain / 100) * 0.08;
  });

  const elapsedSeconds = (phase === "saved" ? savedMs : live ? elapsed : 0) / 1000;
  const message =
    phase === "short"
      ? "太短了，按住再录"
      : phase === "saved"
        ? `已录制 ${elapsedSeconds.toFixed(1)} 秒`
        : "";
  const label =
    phase === "recording"
      ? "松开结束"
      : phase === "saved"
        ? "按住重录"
        : "按住录音";

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>录音</span>
        <span className={styles.state} aria-live="polite">{message}</span>
      </div>

      <div className={styles.body}>
        <p className={styles.time}>
          <span>{elapsedSeconds.toFixed(1)}</span>
          <span className={styles.unit}>s</span>
        </p>

        <div className={styles.wave} aria-hidden="true">
          {heights.map((height, index) => (
            <span
              key={index}
              className={styles.bar}
              style={{ transform: `scaleY(${height.toFixed(3)})` }}
            />
          ))}
        </div>

        <button
          type="button"
          className={styles.hold}
          data-live={live}
          aria-label={label}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            begin();
          }}
          onPointerUp={end}
          onPointerCancel={end}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            if (!event.repeat) begin();
          }}
          onKeyUp={(event) => {
            if (event.key === " " || event.key === "Enter") end();
          }}
        >
          <span className={styles.dot} data-live={live} aria-hidden="true" />
          {label}
        </button>
      </div>
    </div>
  );
}
