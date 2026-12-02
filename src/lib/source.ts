import fs from "node:fs";
import path from "node:path";
import { getDemoEntry } from "@/blocks/manifest";

/**
 * 源码展示优先读磁盘上的真实文件，保证「看到的源码」就是「跑起来的源码」。
 * 后台可以在条目里覆盖，用于 html 型 Demo 或尚未落盘的片段。
 */
export function readDemoSource(block: {
  demoKind: string;
  demoKey: string | null;
  sourceCode: string | null;
}): string | null {
  if (block.sourceCode && block.sourceCode.trim()) return block.sourceCode;
  if (block.demoKind !== "react" || !block.demoKey) return null;

  const entry = getDemoEntry(block.demoKey);
  if (!entry) return null;

  const candidates = [
    path.join(process.cwd(), "src", "blocks", entry.file),
    path.join(process.cwd(), ".next", "server", "src", "blocks", entry.file),
  ];
  for (const file of candidates) {
    try {
      return fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
  }
  return null;
}
