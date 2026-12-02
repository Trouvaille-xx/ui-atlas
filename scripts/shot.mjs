#!/usr/bin/env node
/**
 * 截图工具：通过 Chrome DevTools Protocol 做真实视口（含移动端）截图。
 *
 * 用法:
 *   node scripts/shot.mjs <url> <out.png> [width=1440] [height=1000] [mobile=0] [full=1]
 *
 * 前置: 一个开着调试端口的 Chrome：
 *   chrome --headless=new --remote-debugging-port=9222 --user-data-dir=<tmp> about:blank
 */
const [url, out, widthArg = "1440", heightArg = "1000", mobileArg = "0", fullArg = "1"] = process.argv.slice(2);

if (!url || !out) {
  console.error("usage: node scripts/shot.mjs <url> <out.png> [width] [height] [mobile] [full]");
  process.exit(1);
}

const width = Number(widthArg);
const height = Number(heightArg);
const mobile = mobileArg === "1";
const full = fullArg === "1";
const CDP = process.env.CDP_ENDPOINT || "http://127.0.0.1:9222";

const fs = await import("node:fs/promises");

async function newTarget() {
  const res = await fetch(`${CDP}/json/new?about:blank`, { method: "PUT" });
  if (!res.ok) throw new Error(`new target failed: ${res.status}`);
  return res.json();
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = new Map();

  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
      return;
    }
    const handlers = listeners.get(msg.method);
    if (handlers) handlers.forEach((fn) => fn(msg.params));
  });

  const ready = new Promise((resolve, reject) => {
    ws.addEventListener("open", () => resolve());
    ws.addEventListener("error", (e) => reject(new Error(String(e?.message ?? e))));
  });

  return {
    ready,
    send(method, params = {}) {
      const msgId = ++id;
      return new Promise((resolve, reject) => {
        pending.set(msgId, { resolve, reject });
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    },
    once(method) {
      return new Promise((resolve) => {
        const handler = (params) => {
          listeners.set(
            method,
            (listeners.get(method) ?? []).filter((fn) => fn !== handler),
          );
          resolve(params);
        };
        listeners.set(method, [...(listeners.get(method) ?? []), handler]);
      });
    },
    close() {
      ws.close();
    },
  };
}

const target = await newTarget();
const client = connect(target.webSocketDebuggerUrl);
await client.ready;

await client.send("Page.enable");

// 需要登录态的页面：SHOT_COOKIE="atlas_session=xxxx"
if (process.env.SHOT_COOKIE) {
  const index = process.env.SHOT_COOKIE.indexOf("=");
  const name = process.env.SHOT_COOKIE.slice(0, index);
  const value = process.env.SHOT_COOKIE.slice(index + 1);
  await client.send("Network.enable");
  await client.send("Network.setCookie", {
    name,
    value,
    domain: "127.0.0.1",
    path: "/",
    httpOnly: true,
  });
}

await client.send("Emulation.setDeviceMetricsOverride", {
  width,
  height,
  deviceScaleFactor: 1,
  mobile,
});
await client.send("Emulation.setTouchEmulationEnabled", { enabled: mobile });

const loaded = client.once("Page.loadEventFired");
await client.send("Page.navigate", { url });
await loaded;
await new Promise((r) => setTimeout(r, 900));

if (process.env.SHOT_SCROLL) {
  await client.send("Runtime.evaluate", {
    expression: `window.scrollTo(0, ${Number(process.env.SHOT_SCROLL)})`,
  });
  await new Promise((r) => setTimeout(r, 500));
}

// SHOT_CLICK 传 CSS 选择器，先点一下再截图（用于切 tab 之类）
if (process.env.SHOT_CLICK) {
  const selector = JSON.stringify(process.env.SHOT_CLICK);
  await client.send("Runtime.evaluate", {
    expression: `(() => { const el = document.querySelector(${selector}); if (el) el.click(); return !!el; })()`,
  });
  await new Promise((r) => setTimeout(r, 600));
}

const metrics = await client.send("Page.getLayoutMetrics");
const content = metrics.cssContentSize ?? { width, height };
const shot = await client.send("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: full,
  clip: full
    ? { x: 0, y: 0, width, height: Math.min(content.height, 12000), scale: 1 }
    : undefined,
});

await fs.writeFile(out, Buffer.from(shot.data, "base64"));
console.log(
  JSON.stringify({
    out,
    viewport: { width, height },
    content: content,
    scrollWidth: content.width,
    horizontalOverflow: content.width > width + 1,
  }),
);

await client.send("Page.close").catch(() => {});
client.close();
