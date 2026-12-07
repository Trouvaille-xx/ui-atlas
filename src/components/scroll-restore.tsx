"use client";

import { useEffect } from "react";

const KEY = "atlas:browse-scroll";
const FLAG = "atlas:browse-restore";
// 从卡片或查看器返回时才恢复位置
const LEAVING = 'a[href^="/blocks/"], a.viewer__tool[href="/browse"]';

/** 挂载在浏览页：点卡片离开时记住位置，返回时恢复。 */
export default function ScrollRestore() {
  useEffect(() => {
    if (sessionStorage.getItem(FLAG) !== "1") return;
    const saved = Number(sessionStorage.getItem(KEY) ?? "0");
    if (!Number.isFinite(saved) || saved <= 0) {
      sessionStorage.removeItem(FLAG);
      return;
    }

    let done = false;
    const timers: number[] = [];
    const attempt = () => {
      if (done) return;
      window.scrollTo({ top: saved, behavior: "auto" });
      if (Math.abs(window.scrollY - saved) <= 8) {
        done = true;
        sessionStorage.removeItem(FLAG);
      }
    };
    // 路由切换后内容高度可能还在增长，多试几次，成功即停
    [60, 180, 420, 800, 1400, 2200].forEach((delay) => {
      timers.push(window.setTimeout(attempt, delay));
    });
    // 兜底：无论成败，2.4 秒后清掉标记，避免影响下一次浏览
    timers.push(
      window.setTimeout(() => {
        if (!done) sessionStorage.removeItem(FLAG);
      }, 2400),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = (event.target as Element | null)?.closest?.(LEAVING);
      if (!anchor) return;
      sessionStorage.setItem(KEY, String(Math.round(window.scrollY)));
      sessionStorage.setItem(FLAG, "1");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
