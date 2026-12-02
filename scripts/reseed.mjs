#!/usr/bin/env node
/**
 * 开发期重播种：删掉指定 slug 的条目，下次页面请求会按 seed-data 重新插入。
 *   node scripts/reseed.mjs magnet-select hold-delete
 *   node scripts/reseed.mjs --all-seed        # 清空全部条目（谨慎）
 * 只用于本地开发；不要在生产库上跑。
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const args = process.argv.slice(2);
if (!args.length) {
  console.log("用法: node scripts/reseed.mjs <slug...> | --all-seed");
  process.exit(1);
}

const db = new DatabaseSync(path.join(process.cwd(), ".data", "atlas.db"));

if (args[0] === "--all-seed") {
  const result = db.prepare("DELETE FROM blocks").run();
  console.log(`已清空 ${result.changes} 条，下次请求将重新播种。`);
} else {
  const stmt = db.prepare("DELETE FROM blocks WHERE slug = ?");
  for (const slug of args) {
    const result = stmt.run(slug);
    console.log(`${slug}: ${result.changes ? "已删除，待重新播种" : "不存在"}`);
  }
}
