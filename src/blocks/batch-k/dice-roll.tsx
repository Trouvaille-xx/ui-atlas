"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { DemoProps } from "../types";
import styles from "./dice-roll.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const FACE_TRANSFORM: Record<number, string> = {
  1: "translateZ(2.1rem)",
  2: "rotateY(90deg) translateZ(2.1rem)",
  3: "rotateX(90deg) translateZ(2.1rem)",
  4: "rotateX(-90deg) translateZ(2.1rem)",
  5: "rotateY(-90deg) translateZ(2.1rem)",
  6: "rotateY(180deg) translateZ(2.1rem)",
};

const FACE_ROT: Record<number, string> = {
  1: "rotateX(-10deg) rotateY(-14deg)",
  2: "rotateX(-10deg) rotateY(-104deg)",
  3: "rotateX(-100deg) rotateY(-14deg)",
  4: "rotateX(80deg) rotateY(-14deg)",
  5: "rotateX(-10deg) rotateY(76deg)",
  6: "rotateX(-10deg) rotateY(166deg)",
};

export default function DiceRoll({ params }: DemoProps) {
  const turns = clamp(Number(params.turns ?? 55), 0, 100);
  const bounce = clamp(Number(params.bounce ?? 55), 0, 100);
  const duration = 520 + turns * 8;
  const amp = 0.06 + bounce * 0.005;

  const [value, setValue] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [landKey, setLandKey] = useState(0);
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

  function roll() {
    if (rolling) return;
    const next = 1 + Math.floor(Math.random() * 6);
    if (reducedRef.current) {
      setValue(next);
      setLandKey((key) => key + 1);
      return;
    }
    setRolling(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setRolling(false);
      setValue(next);
      setLandKey((key) => key + 1);
    }, duration);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    roll();
  }

  return (
    <div
      className={styles.root}
      role="button"
      tabIndex={0}
      aria-label="骰子：点击或按空格掷出"
      onPointerUp={roll}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.hud} aria-hidden="true">
        <span>DICE · ROLL</span>
        <span>{`D6 · ${value}`}</span>
      </div>
      <div className={styles.stage}>
        <span className={styles.shadow} aria-hidden="true" />
        <div
          key={landKey}
          className={styles.float}
          data-rolling={rolling}
          style={{ "--amp": `${amp}rem`, animationDuration: rolling ? `${duration}ms` : undefined } as CSSProperties}
        >
          <div
            className={styles.cube}
            data-rolling={rolling}
            style={{ transform: rolling ? undefined : FACE_ROT[value], animationDuration: rolling ? `${duration}ms` : undefined }}
          >
            {[1, 2, 3, 4, 5, 6].map((face) => (
              <div key={face} className={styles.face} style={{ transform: FACE_TRANSFORM[face] }} aria-hidden="true">
                {Array.from({ length: 9 }, (_, index) => (
                  <span key={index} className={PIPS[face].includes(index) ? styles.pip : styles.blank} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <span className={styles.srOnly} aria-live="polite">{rolling ? "骰子翻滚中" : `点数 ${value}`}</span>
    </div>
  );
}
