"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import type { DemoProps } from "../types";
import styles from "./sticker-peel.module.css";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function StickerPeel({ params }: DemoProps) {
  const lift = clamp(Number(params.lift ?? 55), 0, 100);
  const corner = clamp(Number(params.corner ?? 55), 0, 100);
  const [peel, setPeel] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [tracking, setTracking] = useState(false);
  const [peeled, setPeeled] = useState(false);
  const sticker = useRef<HTMLDivElement | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function update(clientX: number, clientY: number) {
    const rect = sticker.current?.getBoundingClientRect();
    if (!rect) return;
    const cornerX = rect.right - rect.width * 0.08;
    const cornerY = rect.bottom - rect.height * 0.08;
    const dx = cornerX - clientX;
    const dy = cornerY - clientY;
    const distance = Math.hypot(dx, dy) || 1;
    const reach = rect.width * (0.18 + (corner / 100) * 0.55);
    const raw = 1 - distance / reach;
    if (raw <= 0) {
      setPeel(0);
      setTilt(0);
      return;
    }
    const amount = clamp(raw * (0.45 + (lift / 100) * 0.55), 0, 0.92);
    setPeel(amount);
    setTilt(clamp((Math.atan2(clientY - cornerY, clientX - cornerX) * 180) / Math.PI / 2.2, -18, 18));
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (peeled) return;
    setTracking(true);
    update(event.clientX, event.clientY);
  }

  function handleLeave() {
    if (peeled) return;
    setTracking(false);
    setPeel(0);
    setTilt(0);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (peeled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    setTracking(true);
    update(event.clientX, event.clientY);
  }

  function handlePointerUp() {
    setTracking(false);
  }

  function tear() {
    if (peeled) return;
    setPeeled(true);
    setPeel(0);
    setTracking(false);
  }

  function restore() {
    setPeeled(false);
    setPeel(0);
    setTilt(0);
  }

  const trackingStyle: CSSProperties = { transition: tracking || reduced.current ? "none" : undefined };

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.kicker}>贴纸</span>
        <span className={styles.state} aria-live="polite">
          {peeled ? "已撕下" : peel > 0.04 ? "掀起中" : "贴住"}
        </span>
      </div>

      <div className={styles.stage}>
        <div className={styles.panelWrap}>
          <div className={styles.panel} aria-hidden="true">
            <span className={styles.panelKicker}>PANEL</span>
            <span className={styles.panelLine} />
            <span className={styles.panelLine} />
            <span className={styles.panelLine} />
            <span className={styles.panelFoot}>一份贴在面板上的说明</span>
          </div>

          <span className={styles.ghost} data-show={peeled} aria-hidden="true" />

        <div
          className={styles.stickerWrap}
          ref={sticker}
          role="button"
          tabIndex={0}
          aria-label={peeled ? "贴纸已经撕下" : "贴纸，点击撕下"}
          data-peeled={peeled}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={tear}
          onFocus={() => {
            if (!peeled) {
              setPeel(0.5);
              setTilt(-6);
            }
          }}
          onBlur={() => {
            setPeel(0);
            setTilt(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              tear();
            } else if (event.key === "Escape") {
              restore();
            }
          }}
        >
          <span className={styles.sticker}>
            <span className={styles.stickerTop}>
              <span className={styles.stickerMono}>STICKER · 01</span>
              <span className={styles.stickerDot} aria-hidden="true" />
            </span>
            <span className={styles.stickerTitle}>掀开一角</span>
            <span className={styles.stickerNote}>贴纸下面还有一层</span>
          </span>

          <span
            className={styles.reveal}
            aria-hidden="true"
            style={{ transform: `scale(${peel.toFixed(3)})`, opacity: peel > 0.02 ? 1 : 0, ...trackingStyle }}
          />
          <span className={styles.shade} aria-hidden="true" style={{ opacity: peel * 0.55, transform: `scale(${(0.4 + peel * 0.9).toFixed(2)})`, ...trackingStyle }} />
          <span
            className={styles.flap}
            aria-hidden="true"
            style={{ transform: `rotate(${tilt.toFixed(1)}deg) scale(${peel.toFixed(3)})`, opacity: peel > 0.02 ? 1 : 0, ...trackingStyle }}
          />
        </div>

        <button type="button" className={styles.reset} data-show={peeled} onClick={restore}>
          贴回去
        </button>
        </div>
      </div>
    </div>
  );
}
