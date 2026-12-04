"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./rubber-stamp.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Mark = { id: number; x: number; y: number; rot: number; variant: number };

export default function RubberStamp({ params }: DemoProps) {
  const pressure = clamp(Number(params.pressure ?? 55), 0, 100);
  const ink = clamp(Number(params.ink ?? 60), 0, 100);
  const [pressing, setPressing] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [live, setLive] = useState("");
  const uid = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function stamp() {
    uid.current += 1;
    const mark: Mark = {
      id: uid.current,
      x: 20 + Math.random() * 58,
      y: 16 + Math.random() * 50,
      rot: -10 + Math.random() * 20,
      variant: Math.floor(Math.random() * 3),
    };
    setMarks((current) => [...current.slice(-7), mark]);
    setLive(`已盖 ${Math.min(marks.length + 1, 8)} 个印记`);
  }

  function press() {
    if (pressing) return;
    setPressing(true);
  }

  function release() {
    if (!pressing) return;
    setPressing(false);
    stamp();
  }

  function clear() {
    setMarks([]);
    setLive("印记已清空");
  }

  const sink = (0.12 + (pressure / 100) * 0.5).toFixed(2);
  const shake = (0.5 + (pressure / 100) * 2.2).toFixed(2);
  const markInk = (0.32 + (ink / 100) * 0.55).toFixed(2);

  return (
    <div
      className={styles.wrap}
      style={{ "--sink": `${sink}rem`, "--shake": `${shake}px`, "--ink": markInk } as CSSProperties}
    >
      <div className={styles.head}>
        <span className={styles.kicker}>盖章</span>
        <span className={styles.state} aria-live="polite">{live || `${marks.length} 个印记`}</span>
      </div>

      <div className={styles.stage}>
        <div className={styles.paper} data-pressing={pressing}>
          <span className={styles.paperKicker}>MEMO · ATLAS</span>
          <span className={styles.paperTitle}>已阅</span>
          <span className={styles.rule} />
          <span className={styles.rule} />
          <span className={styles.rule} />
          <span className={styles.paperFoot}>按住右下角的印章，再抬起来</span>

          {marks.map((mark) => (
            <span
              key={mark.id}
              className={styles.mark}
              aria-hidden="true"
              data-variant={mark.variant}
              style={
                {
                  insetInlineStart: `${mark.x}%`,
                  insetBlockStart: `${mark.y}%`,
                  "--rot": `${mark.rot.toFixed(1)}deg`,
                } as CSSProperties
              }
            >
              <span className={styles.markRing} />
              <span className={styles.markBlot} />
              <span className={styles.markText}>已阅</span>
            </span>
          ))}

          <button
            type="button"
            className={styles.stamp}
            aria-label="盖章，按住后抬起留下印记"
            data-pressing={pressing}
            onPointerDown={(event) => {
              if (event.pointerType === "mouse" && event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              press();
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onDoubleClick={clear}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!event.repeat) press();
              } else if (event.key === "Delete" || event.key === "Backspace") {
                event.preventDefault();
                clear();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === "Enter" || event.key === " ") release();
            }}
          >
            <span className={styles.stampHandle} aria-hidden="true" />
            <span className={styles.stampNeck} aria-hidden="true" />
            <span className={styles.stampBase} aria-hidden="true">
              <span className={styles.stampBaseText}>ATLAS</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
