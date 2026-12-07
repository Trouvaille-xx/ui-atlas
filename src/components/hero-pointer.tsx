"use client";

import { useEffect, useRef } from "react";

/**
 * 首页首屏的指针跟随光斑：两层不同惯性，鼠标停下后缓慢收敛；
 * 触屏与 reduced-motion 下不启用。
 */
export default function HeroPointer() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    const host = node?.parentElement;
    if (!node || !host) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const target = { x: 0.5, y: 0.42 };
    const glow = { x: target.x, y: target.y };
    const ring = { x: target.x, y: target.y };
    let frame = 0;

    const write = () => {
      node.style.setProperty("--mx", glow.x.toFixed(4));
      node.style.setProperty("--my", glow.y.toFixed(4));
      node.style.setProperty("--rx", ring.x.toFixed(4));
      node.style.setProperty("--ry", ring.y.toFixed(4));
    };

    const tick = () => {
      frame = 0;
      glow.x += (target.x - glow.x) * 0.18;
      glow.y += (target.y - glow.y) * 0.18;
      ring.x += (target.x - ring.x) * 0.08;
      ring.y += (target.y - ring.y) * 0.08;
      write();
      const settled =
        Math.abs(target.x - glow.x) + Math.abs(target.y - glow.y) < 0.001 &&
        Math.abs(target.x - ring.x) + Math.abs(target.y - ring.y) < 0.001;
      if (!settled) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      target.x = (event.clientX - rect.left) / rect.width;
      target.y = (event.clientY - rect.top) / rect.height;
      node.dataset.active = "true";
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      node.dataset.active = "false";
    };

    write();
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="hero-pointer" aria-hidden="true">
      <span className="hero-pointer__glow" />
      <span className="hero-pointer__ring" />
    </div>
  );
}
