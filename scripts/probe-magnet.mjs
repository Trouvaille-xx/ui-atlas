#!/usr/bin/env node
/**
 * 交互探针：在真实浏览器里验证磁吸选择器（详情页）与卡片内可直接交互。
 *   node scripts/probe-magnet.mjs
 * 前置：Chrome 开着 --remote-debugging-port=9222。
 */
const CDP = process.env.CDP_ENDPOINT || "http://127.0.0.1:9222";
const BASE = process.env.PROBE_BASE || "http://127.0.0.1:3200";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const target = await (await fetch(`${CDP}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
});
await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
const evaluate = async (expression) => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

const read = () =>
  evaluate(`(() => {
    const chips = [...document.querySelectorAll('[role="radio"]')].slice(0, 7);
    return {
      url: location.href,
      labels: chips.map((c) => c.getAttribute('aria-label')),
      checked: chips.map((c) => c.getAttribute('aria-checked')),
      transforms: chips.map((c) => getComputedStyle(c).transform),
      rects: chips.map((c) => {
        const r = c.getBoundingClientRect();
        return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2), Math.round(r.width)];
      }),
    };
  })()`);

const checks = [];
function check(name, pass) {
  checks.push({ name, pass });
}

// 1) 详情页：7 颗圆片，一颗选中、尺寸最大，六边形对称
await send("Page.navigate", { url: `${BASE}/blocks/magnet-select` });
await sleep(3200);
const detail = await read();
check("详情页渲染 7 颗圆形选项", detail.labels.length === 7);

const center = detail.rects[0];
const ring = detail.rects.slice(1);
const angles = ring
  .map(([x, y]) => (Math.atan2(y - center[1], x - center[0]) * 180) / Math.PI)
  .map((a) => (a + 360) % 360)
  .sort((a, b) => a - b);
const symmetric = angles.every((angle, index) => Math.abs(angle - index * 60) < 2);
check("六颗绕中心按 60° 等距排布（对称）", symmetric);

const selectedIndex = detail.checked.findIndex((v) => v === "true");
check("默认有一颗处于选中态", detail.checked.filter((v) => v === "true").length === 1);
check(
  "选中项尺寸大于其余",
  detail.rects[selectedIndex][2] > Math.max(...detail.rects.filter((_, i) => i !== selectedIndex).map((r) => r[2])),
);

// 2) 点六边形上的一颗：在原地放大，不跑到圆心
const targetIndex = 3;
const beforeCenter = detail.rects[targetIndex];
const [x, y] = beforeCenter;
await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
await sleep(700);
const afterClick = await read();
const movedDistance = Math.hypot(
  afterClick.rects[targetIndex][0] - beforeCenter[0],
  afterClick.rects[targetIndex][1] - beforeCenter[1],
);
const distanceFromCenter = Math.hypot(
  afterClick.rects[targetIndex][0] - afterClick.rects[0][0],
  afterClick.rects[targetIndex][1] - afterClick.rects[0][1],
);
check("点击后选中态转移到目标", afterClick.checked[targetIndex] === "true");
check("选中项在原地放大（不跳到圆心）", distanceFromCenter > 20);
check("原位位移只有让位的微调（< 一段半径）", movedDistance < 40);
check("点击不触发页面跳转", afterClick.url === detail.url);
check("其余选项被推开（transform 变化）", afterClick.transforms.some((t, i) => t !== detail.transforms[i]));

// 3) 方向键切换
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
await sleep(500);
const afterKey = await read();
check("方向键可切换选中项", afterKey.checked.filter((v) => v === "true").length === 1 && afterKey.checked[targetIndex] !== "true");

// 4) 首页卡片内可直接交互
await send("Page.navigate", { url: `${BASE}/` });
await sleep(3200);
const homeBefore = await read();
const homeTarget = homeBefore.checked.findIndex((v) => v === "false");
const [hx, hy] = homeBefore.rects[homeTarget];
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: hx, y: hy, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: hx, y: hy, button: "left", clickCount: 1 });
await sleep(600);
const homeAfter = await read();
check("卡片内可直接切换选中", homeAfter.checked[homeTarget] === "true");
check("卡片内交互不触发跳转", homeAfter.url === homeBefore.url);

let failed = 0;
for (const item of checks) {
  if (!item.pass) failed += 1;
  console.log(`${item.pass ? "PASS" : "FAIL"}  ${item.name}`);
}
console.log(failed ? `\n${failed} 项失败` : "\n全部通过");
ws.close();
process.exit(failed ? 1 : 0);
