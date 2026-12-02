#!/usr/bin/env node
/**
 * 交付自检：扫 src 下的源码，对照项目规范查硬性问题。
 *   node scripts/check-ui.mjs
 * 退出码 0 = 全部通过。
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(process.cwd(), "src");
const SKIP_DIRS = new Set(["node_modules", ".next"]);
// 种子数据里的 htmlDemo 是独立文档（沙箱 iframe 内自成一页），px 属于文档内部实现，
// 不参与站点版式规范检查；条目文案本身仍会被其他规则覆盖。
const EXEMPT = [/[\\/]src[\\/]lib[\\/]seed-data[\\/]/];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      files.push(...(await walk(path.join(dir, entry.name))));
    } else if (/\.(tsx?|css|md)$/.test(entry.name)) {
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

// 逐文件读，并对每个文件做一组正则统计。
const RULES = [
  {
    id: "emoji",
    label: "emoji / 图标化符号",
    pattern: /[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|[\u{2B00}-\u{2BFF}]|\uFE0F/gu,
  },
  {
    id: "banned-color",
    label: "禁用主色（黑/紫/深蓝/伪中性深蓝）",
    pattern:
      /#(?:000000|111111|1a1a1a|1f1f1f|7c3aed|8b5cf6|a855f7|6366f1|1e3a8a|1e40af|1d4ed8|2563eb|0f172a|111827|1e293b)\b/gi,
  },
  {
    id: "fixed-font",
    label: "写死的 px 字号",
    pattern: /font-size\s*:\s*\d+px/gi,
  },
  {
    id: "fixed-size",
    label: "写死的 2 位以上 px 宽高",
    pattern: /(?<![a-z-])(?:width|height)\s*:\s*\d{2,}px/gi,
  },
  {
    id: "viewport-unit",
    label: "100vh / 100vw",
    pattern: /100(?:vh|vw)/g,
  },
  {
    id: "explain-note",
    label: "功能说明性备注",
    pattern: /注：|说明：|温馨提示|系统自动生成|不可修改|点击此处|该字段/g,
  },
  {
    id: "lorem",
    label: "占位文案",
    pattern: /lorem ipsum|TODO:|FIXME/gi,
  },
];

const files = await walk(ROOT);
const problems = [];

for (const file of files) {
  const text = await readFile(file, "utf8");
  const exempt = EXEMPT.some((pattern) => pattern.test(file));
  for (const rule of RULES) {
    if (exempt && ["fixed-font", "fixed-size", "viewport-unit"].includes(rule.id)) continue;
    const hits = [...text.matchAll(rule.pattern)];
    if (!hits.length) continue;
    for (const hit of hits.slice(0, 5)) {
      const index = hit.index ?? 0;
      const line = text.slice(0, index).split("\n").length;
      problems.push({
        file: path.relative(process.cwd(), file),
        line,
        rule: rule.label,
        sample: hit[0].trim().slice(0, 40),
      });
    }
  }
}

if (!problems.length) {
  console.log(`通过：${files.length} 个文件，0 处硬性问题。`);
  process.exit(0);
}

console.log(`发现 ${problems.length} 处问题：`);
for (const problem of problems) {
  console.log(`  ${problem.file}:${problem.line}  [${problem.rule}]  ${problem.sample}`);
}
process.exit(1);
