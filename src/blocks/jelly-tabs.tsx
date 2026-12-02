"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "./types";
import styles from "./jelly-tabs.module.css";

const TABS = ["概览", "动效", "布局", "字体"];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function JellyTabs({ params }: DemoProps) {
  const squash = clamp(Number(params.squash ?? 55), 0, 100);
  const inertia = clamp(Number(params.inertia ?? 60), 0, 100);

  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const reducedRef = useRef(false);

  const [active, setActive] = useState(0);
  const [squashing, setSquashing] = useState(false);
  const [geom, setGeom] = useState<Array<{ left: number; width: number }>>([]);
  const [ready, setReady] = useState(false);

  const settle = 240 + inertia * 2.6;
  const unit = geom[0]?.width || 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      timersRef.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    const measure = () => {
      setGeom(
        tabRefs.current.map((tab) =>
          tab ? { left: tab.offsetLeft, width: tab.offsetWidth } : { left: 0, width: 0 },
        ),
      );
      raf = requestAnimationFrame(() => setReady(true));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  function select(index: number) {
    if (index < 0 || index >= TABS.length || index === activeRef.current) return;
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];

    if (reducedRef.current) {
      activeRef.current = index;
      setActive(index);
      setSquashing(false);
      return;
    }

    setSquashing(true);
    const timer = window.setTimeout(
      () => {
        activeRef.current = index;
        setActive(index);
        setSquashing(false);
      },
      80 + inertia * 0.5,
    );
    timersRef.current.push(timer);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (activeRef.current + 1) % TABS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (activeRef.current - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = TABS.length - 1;
    }
    if (next === null) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  const current = geom[active] ?? { left: 0, width: 0 };
  const squashAmount = 1 - (squash / 100) * 0.34;
  const skew = (inertia / 100) * 5;
  const indicatorStyle: React.CSSProperties = {
    inlineSize: `${unit}px`,
    transform: `translate3d(${current.left}px, 0, 0) scaleX(${
      (current.width / unit) * (squashing ? squashAmount : 1)
    }) skewX(${squashing ? skew : 0}deg)`,
    opacity: current.width ? 1 : 0,
    transition: ready
      ? `transform ${squashing ? "90ms" : `${settle}ms`} ${
          squashing ? "var(--ease)" : "var(--ease-jelly)"
        }`
      : "none",
  };

  return (
    <div className={styles.tabs}>
      <div
        ref={listRef}
        className={styles.list}
        role="tablist"
        aria-label="果冻标签"
        onKeyDown={handleKeyDown}
      >
        <span className={styles.indicator} aria-hidden="true" style={indicatorStyle} />
        {TABS.map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${uid}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${uid}-panel`}
            tabIndex={index === active ? 0 : -1}
            className={styles.tab}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            onClick={() => select(index)}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        key={active}
        className={styles.panel}
        role="tabpanel"
        id={`${uid}-panel`}
        aria-labelledby={`${uid}-tab-${active}`}
        tabIndex={0}
      >
        <span className={styles.panelLabel}>{TABS[active]}</span>
        <span className={styles.rule} aria-hidden="true" />
        <span className={styles.index} aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / {String(TABS.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
