"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./radial-hold.module.css";

const ITEMS = ["分享", "收藏", "固定", "复制", "重命名", "更多"];
const HOLD_MS = 350;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function RadialHold({ params }: DemoProps) {
  const radius = clamp(Number(params.radius ?? 55), 0, 100);
  const count = clamp(Math.round(Number(params.items ?? 6)), 4, 6);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const holdTimer = useRef(0);
  const [size, setSize] = useState({ w: 360, h: 225 });
  const [phase, setPhase] = useState<"idle" | "holding" | "open">("idle");
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [hot, setHot] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize({ w: rect.width || 360, h: rect.height || 225 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  const r = Math.max(36, Math.min(Math.min(size.w, size.h) * (0.28 + radius * 0.0014), 116));
  const diameter = r * 2 + 6;
  const sector = (Math.PI * 2) / count;

  function close() {
    window.clearTimeout(holdTimer.current);
    setPhase("idle");
    setHot(null);
  }

  function beginAt(x: number, y: number) {
    const pad = r + 4;
    setCenter({
      x: clamp(x, pad, Math.max(pad, size.w - pad)),
      y: clamp(y, pad, Math.max(pad, size.h - pad)),
    });
    setHot(null);
    setPhase("holding");
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      setPhase("open");
      setHot(0);
    }, HOLD_MS);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (phase !== "idle" || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    beginAt(event.clientX - rect.left, event.clientY - rect.top);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (phase !== "open") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - center.x;
    const dy = event.clientY - rect.top - center.y;
    const distance = Math.hypot(dx, dy);
    if (distance > r * 1.4) close();
    else if (distance < r * 0.24) setHot(null);
    else {
      const start = -Math.PI / 2 - sector / 2;
      const raw = Math.atan2(dy, dx) - start;
      const angle = ((raw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      setHot(Math.min(count - 1, Math.floor(angle / sector)));
    }
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (phase === "open" && hot !== null) setPicked(ITEMS[hot]);
    close();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if ((event.key === " " || event.key === "Enter") && phase === "idle" && !event.repeat) {
      event.preventDefault();
      beginAt(size.w / 2, size.h / 2);
      return;
    }
    if (phase !== "open") return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setHot((value) => ((value ?? 0) + 1) % count);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setHot((value) => ((value ?? 0) - 1 + count) % count);
    }
  }

  function handleKeyUp(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== " " && event.key !== "Enter") return;
    if (phase === "open" && hot !== null) setPicked(ITEMS[hot]);
    close();
  }

  function wedge(index: number) {
    const start = -Math.PI / 2 - sector / 2 + index * sector;
    let path = "polygon(50% 50%";
    for (let step = 0; step <= 3; step += 1) {
      const angle = start + (sector * step) / 3;
      path += `, ${(50 + 50 * Math.cos(angle)).toFixed(1)}% ${(50 + 50 * Math.sin(angle)).toFixed(1)}%`;
    }
    return `${path})`;
  }

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-phase={phase}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={close}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
    >
      <div className={styles.topline} aria-hidden="true">
        <span>RADIAL · MENU</span>
        <span>{String(count).padStart(2, "0")} ITEMS</span>
      </div>

      <button
        type="button"
        className={styles.trigger}
        data-holding={phase === "holding"}
        data-open={phase === "open"}
        aria-haspopup="menu"
        aria-expanded={phase === "open"}
        aria-controls={phase === "open" ? `${uid}-menu` : undefined}
        aria-label="长按展开快捷菜单"
      >
        按住
      </button>

      <div className={styles.readout} aria-live="polite">{picked ? `已选 · ${picked}` : "—"}</div>
      <span className={styles.srOnly} aria-live="polite">{phase === "open" && hot !== null ? ITEMS[hot] : ""}</span>

      {phase === "open" ? (
        <div id={`${uid}-menu`} className={styles.menu} role="menu" aria-label="快捷操作" style={{ left: center.x, top: center.y, inlineSize: diameter, blockSize: diameter }}>
          <div className={styles.disc}>
            {Array.from({ length: count }, (_, index) => (
              <span key={`wedge-${index}`} className={styles.wedge} data-hot={hot === index} aria-hidden="true" style={{ clipPath: wedge(index) }} />
            ))}
            {Array.from({ length: count }, (_, index) => {
              const boundary = -Math.PI / 2 - sector / 2 + index * sector;
              return <span key={`sep-${index}`} className={styles.sep} aria-hidden="true" style={{ transform: `rotate(${((boundary + Math.PI / 2) * 180) / Math.PI}deg)` }} />;
            })}
            {Array.from({ length: count }, (_, index) => {
              const middle = -Math.PI / 2 + index * sector;
              return (
                <div key={`item-${index}`} role="menuitem" aria-current={hot === index ? "true" : undefined} className={styles.item} data-hot={hot === index} style={{ left: `${50 + Math.cos(middle) * 33}%`, top: `${50 + Math.sin(middle) * 33}%` }}>
                  {ITEMS[index]}
                </div>
              );
            })}
            <span className={styles.hub} aria-hidden="true">{hot === null ? "·" : ITEMS[hot]}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
