import type { Block } from "../types";

export type SeedBlock = Omit<Block, "id" | "createdAt" | "updatedAt">;

export const magnetSelect: SeedBlock = {
  slug: "magnet-select",
  title: "Magnetic select",
  summary: "七颗圆片按正六边形排布，选中的那颗在原地涨大，其余顺着力道让开；光标靠近时整簇朝光标轻偏。",
  description:
    "七颗空白圆片固定站位：中心一颗，四周六颗按正六边形等距环绕。点任意一颗，它就在自己的位置涨大，变成一颗有光泽的实心圆；其余圆片顺着远离它的方向让开，让出空隙。推开力度决定让开多远：力度小时挤在一起，力度大时散得开。光标在簇里移动时，整簇朝光标方向偏一点点，离开即回正。",
  usage: "筛选器、标签选择、偏好设置这类选项不多、又希望点一下就有一眼可见反应的场景。",
  structural: "picker",
  interactions: ["select", "press", "hover"],
  tags: ["magnetic", "cluster", "chip", "filter"],
  demoKind: "react",
  demoKey: "magnet-select",
  htmlDemo: null,
  props: [
    {
      name: "pull",
      type: "number",
      defaultValue: "55",
      description: "圆周被推开的距离，0 到 100。",
    },
    {
      name: "size",
      type: "string",
      defaultValue: '"Large"',
      description: "整簇尺寸，Small 或 Large。",
    },
  ],
  controls: [
    {
      key: "pull",
      label: "推开力度",
      type: "range",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 55,
      hint: "0 = 挤在一起，100 = 散到最开",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: ["Small", "Large"],
      defaultValue: "Large",
      hint: "Large 用于宽松布局，Small 用于工具栏",
    },
  ],
  prompt: `七颗浅色圆片围成一簇：正中一颗，四周六颗按正六边形等距环绕，都带很浅的投影，像浮在浅灰台面上。

点任意一颗，它就在自己的位置涨大，变成一颗有光泽的蓝色实心球，中心偏亮、边缘更深；其余圆片顺着「远离它」的方向让开，让出一圈空隙，不会跑到中间去。

推开力度决定让开的距离：力度小，六颗挤在它周围；力度大，散得更开，变化要连续，像被慢慢推开。

光标在簇内移动时，整簇朝光标方向轻偏一点，离开回正；尺寸分大小两档，比例不变，窗口变窄时整簇缩小但不出界。`,
  sourceCode: null,
  license: "MIT",
  status: "published",
  featured: true,
  sortOrder: 10,
};

const HOLD_DELETE_HTML = `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: grid;
    place-items: center;
    background: transparent;
    font-family: "Inter", "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    color: #17181a;
  }
  .wrap { display: grid; gap: 18px; justify-items: center; }

  .hold {
    --p: 0;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 52px;
    padding: 0 26px;
    border-radius: 999px;
    border: 1px solid #d5d5d1;
    background: #ffffff;
    color: #17181a;
    font-size: 15px;
    letter-spacing: 0.02em;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
    transition: border-color 180ms ease, color 180ms ease, transform 180ms cubic-bezier(.16,1,.3,1);
  }
  .hold:hover { border-color: #8b8b86; }
  .hold:active { transform: scale(0.985); }
  .hold:focus-visible { outline: 2px solid #1b4dff; outline-offset: 3px; }

  .hold::before {
    content: "";
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    background: conic-gradient(#1b4dff calc(var(--p) * 1%), transparent 0);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    mask-composite: exclude;
    padding: 2px;
    opacity: 0;
    transition: opacity 140ms ease;
    pointer-events: none;
  }
  .hold[data-active="true"]::before { opacity: 1; }
  .hold[data-active="true"] { border-color: transparent; }

  .hold .ring {
    position: absolute;
    left: 12px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #1b4dff;
    transform: scale(calc(0.3 + var(--p) / 140));
    opacity: calc(var(--p) / 100);
    pointer-events: none;
  }

  .hold[data-done="true"] {
    border-color: #1b4dff;
    background: #1b4dff;
    color: #ffffff;
  }
  .hold[data-done="true"] .label { text-decoration: line-through; text-decoration-thickness: 1px; }

  .caption {
    font-size: 12px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #8b8b86;
  }
  .rearm {
    min-height: 34px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid #e7e7e5;
    background: transparent;
    color: #5c5b56;
    font-size: 13px;
    cursor: pointer;
    opacity: 0;
    pointer-events: none;
    transition: opacity 200ms ease, border-color 160ms ease;
  }
  .rearm[data-visible="true"] { opacity: 1; pointer-events: auto; }
  .rearm:hover { border-color: #8b8b86; }
  @media (prefers-reduced-motion: reduce) {
    .hold, .rearm { transition: none; }
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="caption">hold to delete</div>
    <button class="hold" type="button" aria-describedby="hint">
      <span class="ring" aria-hidden="true"></span>
      <span class="label">删除这条记录</span>
    </button>
    <button class="rearm" type="button">复原</button>
  </div>
  <script>
    const HOLD_MS = 1200;
    const btn = document.querySelector(".hold");
    const rearm = document.querySelector(".rearm");
    let raf = 0, start = 0, holding = false;

    function setProgress(p) {
      btn.style.setProperty("--p", String(p));
    }
    function tick(now) {
      if (!holding) return;
      const p = Math.min(100, ((now - start) / HOLD_MS) * 100);
      setProgress(p);
      if (p >= 100) { finish(); return; }
      raf = requestAnimationFrame(tick);
    }
    function begin(e) {
      if (btn.dataset.done === "true") return;
      e.preventDefault();
      if (holding) return;
      holding = true;
      start = performance.now();
      btn.dataset.active = "true";
      raf = requestAnimationFrame(tick);
    }
    function cancel() {
      holding = false;
      cancelAnimationFrame(raf);
      btn.dataset.active = "false";
      if (btn.dataset.done !== "true") setProgress(0);
    }
    function finish() {
      holding = false;
      cancelAnimationFrame(raf);
      btn.dataset.done = "true";
      btn.dataset.active = "false";
      setProgress(100);
      rearm.dataset.visible = "true";
    }
    function reset() {
      btn.dataset.done = "false";
      btn.dataset.active = "false";
      setProgress(0);
      rearm.dataset.visible = "false";
    }
    btn.addEventListener("pointerdown", begin);
    btn.addEventListener("pointerup", cancel);
    btn.addEventListener("pointerleave", cancel);
    btn.addEventListener("pointercancel", cancel);
    btn.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") begin(e);
    });
    btn.addEventListener("keyup", cancel);
    rearm.addEventListener("click", reset);
  </script>
</body>
</html>`;

export const holdDelete: SeedBlock = {
  slug: "hold-delete",
  title: "Hold to delete",
  summary: "按住 1.2 秒，进度走满才真正执行删除。",
  description:
    "一颗看起来普通的删除按钮，按住时沿边框长出一段进度，走满才落定。松手即回弹归零，误触不会产生任何结果；落定后按钮整体变实心，旁边出现「复原」把它退回来，方便反复演示。",
  usage: "删除、清空、撤销这类不可逆操作，用时间成本代替二次确认弹窗。",
  structural: "button",
  interactions: ["hold", "press"],
  tags: ["confirm", "destructive", "progress", "hold"],
  demoKind: "html",
  demoKey: null,
  htmlDemo: HOLD_DELETE_HTML,
  props: [],
  controls: [],
  prompt: `需要长按才生效的删除按钮。静止时白底胶囊、细边框、深灰字，和普通按钮没区别，只是触控区更高。

按住后边框内侧长出一段蓝色进度，约 1.2 秒走满；松手或手指移出，进度立即回退归零，什么也不发生。

走满瞬间按钮填成实心蓝、文字反白并加删除线，旁边浮现「复原」，点它回到初始状态。

键盘按住空格或回车同样有效，焦点态有一圈清晰描边。`,
  sourceCode: HOLD_DELETE_HTML,
  license: "MIT",
  status: "published",
  featured: true,
  sortOrder: 20,
};

export const CORE_BLOCKS: SeedBlock[] = [magnetSelect, holdDelete];
