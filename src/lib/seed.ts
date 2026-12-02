import type { DatabaseSync } from "node:sqlite";
import { SEED_BLOCKS } from "./seed-data";

/**
 * 幂等种子：按 slug 补齐缺失条目。
 * 已存在的一律跳过，后台改过的内容、下架的条目都不会被重置。
 */
export function seedBlocks(db: DatabaseSync): void {
  const exists = db.prepare("SELECT 1 AS hit FROM blocks WHERE slug = ?");
  const insert = db.prepare(
    `INSERT INTO blocks (
      id, slug, title, summary, description, usage, structural, interactions, tags,
      demo_kind, demo_key, html_demo, props, controls, prompt, source_code, license,
      status, featured, sort_order, created_at, updated_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  );
  const now = new Date().toISOString();

  db.exec("BEGIN");
  try {
    for (const block of SEED_BLOCKS) {
      if (exists.get(block.slug)) continue;
      insert.run(
        block.slug,
        block.slug,
        block.title,
        block.summary,
        block.description,
        block.usage,
        block.structural,
        JSON.stringify(block.interactions),
        JSON.stringify(block.tags),
        block.demoKind,
        block.demoKey,
        block.htmlDemo,
        JSON.stringify(block.props),
        JSON.stringify(block.controls),
        block.prompt,
        block.sourceCode,
        block.license,
        block.status,
        block.featured ? 1 : 0,
        block.sortOrder,
        now,
        now,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
