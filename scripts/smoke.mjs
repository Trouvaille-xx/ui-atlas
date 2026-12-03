#!/usr/bin/env node
/**
 * 冒烟测试：对运行中的站点（默认 http://127.0.0.1:3200）逐条检查关键路由。
 *   node scripts/smoke.mjs [baseUrl]
 */
const base = (process.argv[2] ?? "http://127.0.0.1:3200").replace(/\/$/, "");

const CASES = [
  { path: "/", expect: ["UI Atlas", "精选条目"] },
  { path: "/browse", expect: ["全部条目"] },
  { path: "/interactions", expect: ["按交互方式"] },
  { path: "/components", expect: ["小世界正在装修中"] },
  { path: "/about", expect: ["UI Atlas"], status: 307 },
  { path: "/blocks/magnet-select", expect: ["Magnetic select", "参数"] },
  { path: "/blocks/hold-delete", expect: ["Hold to delete"] },
  { path: "/api/blocks", expect: ["blocks"] },
  { path: "/login", expect: ["口令"] },
];

let failed = 0;

for (const testCase of CASES) {
  const url = `${base}${testCase.path}`;
  try {
    const res = await fetch(url, { redirect: "manual" });
    const body = await res.text();
    const expectedStatus = testCase.status ?? 200;
    const missing = testCase.expect.filter((needle) => !body.includes(needle));
    const ok = res.status === expectedStatus && missing.length === 0;
    if (!ok) failed += 1;
    console.log(
      `${ok ? "PASS" : "FAIL"}  ${testCase.path}  status=${res.status}` +
        (missing.length ? `  缺少: ${missing.join(", ")}` : ""),
    );
  } catch (error) {
    failed += 1;
    console.log(`FAIL  ${testCase.path}  ${error.message}`);
  }
}

console.log(failed ? `\n${failed} 个用例失败` : "\n全部通过");
process.exit(failed ? 1 : 0);
