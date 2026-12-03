"use client";

import { useEffect, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./meme-caption.module.css";

const MAX_LEN = 40;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function MemeCaption({ params }: DemoProps) {
  const size = clamp(Number(params.size ?? 55), 0, 100);
  const paramPos = params.pos === "下" ? "bottom" : "top";
  const [text, setText] = useState("这个需求很急");
  const [pos, setPos] = useState<"top" | "bottom">(paramPos);

  useEffect(() => setPos(paramPos), [paramPos]);

  const chars = [...text].length;
  const base = 0.9 + (size / 100) * 1.0;
  const factor = chars <= 9 ? 1 : Math.max(0.5, 9 / chars);
  const fontSize = `${(base * factor).toFixed(2)}rem`;

  return (
    <div className={styles.wrap}>
      <div className={styles.stage}>
        <svg className={styles.art} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <rect className={styles.bg} x="0" y="0" width="320" height="200" />
          <rect className={styles.window} x="28" y="18" width="132" height="94" rx="4" />
          <circle className={styles.sun} cx="122" cy="50" r="16" />
          <path className={styles.hill} d="M28 112 62 82l30 18 28-26 40 38Z" />
          <rect className={styles.mullion} x="94" y="18" width="2" height="94" />
          <rect className={styles.frame} x="222" y="30" width="52" height="36" rx="2" />
          <path className={styles.frameIn} d="M228 60l12-14 9 10 7-8 12 12Z" />
          <rect className={styles.desk} x="8" y="142" width="304" height="9" rx="2" />
          <rect className={styles.leg} x="34" y="151" width="7" height="38" rx="2" />
          <rect className={styles.leg} x="278" y="151" width="7" height="38" rx="2" />
          <rect className={styles.laptopBase} x="112" y="131" width="92" height="8" rx="3" />
          <rect className={styles.laptop} x="126" y="92" width="64" height="40" rx="4" />
          <rect className={styles.screen} x="131" y="97" width="54" height="30" rx="2" />
          <path className={styles.screenLine} d="M137 107h42M137 114h28" />
          <rect className={styles.pot} x="180" y="133" width="18" height="12" rx="2" />
          <path className={styles.leaf} d="M189 133c-6-8-16-9-20-5 5 7 13 9 20 5Zm0 0c6-8 16-9 20-5-5 7-13 9-20 5Z" />
          <circle className={styles.head} cx="240" cy="108" r="14" />
          <path className={styles.body} d="M222 158v-18a18 18 0 0 1 18-18h4a18 18 0 0 1 18 18v18Z" />
          <path className={styles.arm} d="M254 132 268 108" />
          <circle className={styles.hand} cx="269" cy="105" r="4.5" />
        </svg>

        {chars > 0 ? (
          <p className={styles.caption} data-pos={pos} style={{ fontSize }}>
            {text}
          </p>
        ) : null}
      </div>

      <div className={styles.controls}>
        <input
          className={styles.input}
          value={text}
          maxLength={MAX_LEN}
          onChange={(event) => setText(event.target.value)}
          placeholder="写一句台词"
          aria-label="梗图台词"
          spellCheck={false}
        />
        <div className={styles.seg} role="group" aria-label="文字位置">
          <button
            type="button"
            className={styles.segButton}
            data-active={pos === "top"}
            aria-pressed={pos === "top"}
            onClick={() => setPos("top")}
          >
            上方
          </button>
          <button
            type="button"
            className={styles.segButton}
            data-active={pos === "bottom"}
            aria-pressed={pos === "bottom"}
            onClick={() => setPos("bottom")}
          >
            下方
          </button>
        </div>
      </div>
    </div>
  );
}
