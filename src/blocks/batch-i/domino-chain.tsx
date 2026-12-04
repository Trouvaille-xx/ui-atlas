"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./domino-chain.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function DominoChain({ params }: DemoProps) {
  const speed = clamp(Number(params.speed ?? 55), 0, 100);
  const count = clamp(Math.round(Number(params.count ?? 10)), 6, 14);
  const fall = 560 - speed * 3.2;
  const interval = fall * 0.42;
  const total = fall + interval * (count - 1) + 40;

  const [down, setDown] = useState(false);
  const [bounce, setBounce] = useState(0);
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

  useEffect(() => {
    window.clearTimeout(timer.current);
    setDown(false);
    setBounce(0);
  }, [count]);

  function toggle() {
    window.clearTimeout(timer.current);
    if (down) {
      setDown(false);
      setBounce(0);
      return;
    }
    setDown(true);
    if (reducedRef.current) return;
    timer.current = window.setTimeout(() => setBounce((value) => value + 1), total);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    toggle();
  }

  return (
    <div
      className={styles.root}
      role="button"
      tabIndex={0}
      aria-pressed={down}
      aria-label={down ? "多米诺骨牌已倒下，点击重新立起" : "多米诺骨牌，点击或按空格推倒"}
      onClick={toggle}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>DOMINO · CHAIN</span>
        <span>{`${String(count).padStart(2, "0")} PCS`}</span>
      </div>

      <div className={styles.stage}>
        <div className={styles.bouncer} key={`${count}-${bounce}`} data-bounce={bounce > 0}>
          <div className={styles.row} style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {Array.from({ length: count }, (_, index) => (
              <span
                key={index}
                className={styles.tile}
                data-first={index === 0}
                aria-hidden="true"
                style={{
                  transform: `rotate(${down ? 76 : 0}deg)`,
                  transitionDuration: down ? `${fall}ms` : "180ms",
                  transitionDelay: down ? `${index * interval}ms` : "0ms",
                }}
              />
            ))}
          </div>
          <span className={styles.baseline} aria-hidden="true" />
        </div>
      </div>

      <span className={styles.srOnly} aria-live="polite">
        {down ? "多米诺已依次倒下" : "多米诺重新立起"}
      </span>
    </div>
  );
}
