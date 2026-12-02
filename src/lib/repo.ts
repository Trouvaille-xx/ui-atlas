import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { Block, BlockFilters, BlockInput, BlockProp, ControlDef } from "./types";
import { getDb } from "./db";

type Row = Record<string, unknown>;

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function rowToBlock(row: Row): Block {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    summary: String(row.summary ?? ""),
    description: String(row.description ?? ""),
    usage: String(row.usage ?? ""),
    structural: String(row.structural),
    interactions: parseJson<string[]>(row.interactions, []),
    tags: parseJson<string[]>(row.tags, []),
    demoKind: (row.demo_kind === "html" ? "html" : "react") as Block["demoKind"],
    demoKey: row.demo_key ? String(row.demo_key) : null,
    htmlDemo: row.html_demo ? String(row.html_demo) : null,
    props: parseJson<BlockProp[]>(row.props, []),
    controls: parseJson<ControlDef[]>(row.controls, []),
    prompt: String(row.prompt ?? ""),
    sourceCode: row.source_code ? String(row.source_code) : null,
    license: String(row.license ?? "MIT"),
    status: (row.status === "published" ? "published" : "draft") as Block["status"],
    featured: Number(row.featured) === 1,
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/[\u4e00-\u9fa5]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `block-${randomUUID().slice(0, 6)}`;
}

function uniqueSlug(db: DatabaseSync, base: string, excludeId?: string): string {
  let candidate = base;
  let n = 2;
  for (;;) {
    const row = db
      .prepare("SELECT id FROM blocks WHERE slug = ? AND id <> ?")
      .get(candidate, excludeId ?? "") as Row | undefined;
    if (!row) return candidate;
    candidate = `${base}-${n++}`;
  }
}

export function listBlocks(filters: BlockFilters = {}): Block[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];

  const status = filters.status ?? "published";
  if (status !== "all") {
    where.push("status = ?");
    params.push(status);
  }
  if (filters.structural) {
    where.push("structural = ?");
    params.push(filters.structural);
  }
  if (filters.featured) where.push("featured = 1");
  if (filters.q) {
    where.push("(title LIKE ? OR summary LIKE ? OR description LIKE ? OR tags LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }

  const order = filters.featured
    ? "sort_order ASC, created_at DESC"
    : "sort_order ASC, created_at DESC";

  let sql = `SELECT * FROM blocks ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY ${order}`;
  if (filters.limit) {
    sql += " LIMIT ?";
    params.push(filters.limit);
    if (filters.offset) {
      sql += " OFFSET ?";
      params.push(filters.offset);
    }
  }

  let rows = db.prepare(sql).all(...params) as Row[];
  let blocks = rows.map(rowToBlock);

  // 交互方式是 JSON 数组，SQL 里不好精确匹配，这里做二次过滤。
  if (filters.interaction) {
    blocks = blocks.filter((b) => b.interactions.includes(filters.interaction!));
  }
  if (filters.tag) {
    blocks = blocks.filter((b) => b.tags.includes(filters.tag!));
  }
  return blocks;
}

export function getBlockBySlug(slug: string): Block | null {
  const row = getDb().prepare("SELECT * FROM blocks WHERE slug = ?").get(slug) as Row | undefined;
  return row ? rowToBlock(row) : null;
}

export function getBlockById(id: string): Block | null {
  const row = getDb().prepare("SELECT * FROM blocks WHERE id = ?").get(id) as Row | undefined;
  return row ? rowToBlock(row) : null;
}

export function createBlock(input: BlockInput): Block {
  const db = getDb();
  const now = new Date().toISOString();
  const id = randomUUID();
  const slug = uniqueSlug(db, input.slug?.trim() || slugify(input.title));

  db.prepare(
    `INSERT INTO blocks (
      id, slug, title, summary, description, usage, structural, interactions, tags,
      demo_kind, demo_key, html_demo, props, controls, prompt, source_code, license,
      status, featured, sort_order, created_at, updated_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(
    id,
    slug,
    input.title.trim(),
    input.summary ?? "",
    input.description ?? "",
    input.usage ?? "",
    input.structural,
    JSON.stringify(input.interactions ?? []),
    JSON.stringify(input.tags ?? []),
    input.demoKind ?? "react",
    input.demoKey ?? null,
    input.htmlDemo ?? null,
    JSON.stringify(input.props ?? []),
    JSON.stringify(input.controls ?? []),
    input.prompt ?? "",
    input.sourceCode ?? null,
    input.license ?? "MIT",
    input.status ?? "draft",
    input.featured ? 1 : 0,
    input.sortOrder ?? 0,
    now,
    now,
  );

  return getBlockById(id)!;
}

const UPDATABLE: Array<[keyof BlockInput, string, (v: unknown) => unknown]> = [
  ["title", "title", (v) => String(v ?? "")],
  ["summary", "summary", (v) => String(v ?? "")],
  ["description", "description", (v) => String(v ?? "")],
  ["usage", "usage", (v) => String(v ?? "")],
  ["structural", "structural", (v) => String(v ?? "")],
  ["interactions", "interactions", (v) => JSON.stringify(v ?? [])],
  ["tags", "tags", (v) => JSON.stringify(v ?? [])],
  ["demoKind", "demo_kind", (v) => (v === "html" ? "html" : "react")],
  ["demoKey", "demo_key", (v) => (v ? String(v) : null)],
  ["htmlDemo", "html_demo", (v) => (v ? String(v) : null)],
  ["props", "props", (v) => JSON.stringify(v ?? [])],
  ["controls", "controls", (v) => JSON.stringify(v ?? [])],
  ["prompt", "prompt", (v) => String(v ?? "")],
  ["sourceCode", "source_code", (v) => (v ? String(v) : null)],
  ["license", "license", (v) => String(v || "MIT")],
  ["status", "status", (v) => (v === "published" ? "published" : "draft")],
  ["featured", "featured", (v) => (v ? 1 : 0)],
  ["sortOrder", "sort_order", (v) => Number(v ?? 0)],
];

export function updateBlock(id: string, patch: Partial<BlockInput>): Block | null {
  const db = getDb();
  const current = getBlockById(id);
  if (!current) return null;

  const sets: string[] = [];
  const params: (string | number | null)[] = [];

  for (const [key, column, encode] of UPDATABLE) {
    if (!(key in patch)) continue;
    sets.push(`${column} = ?`);
    params.push(encode(patch[key]) as string | number | null);
  }

  if (patch.slug && patch.slug.trim() && patch.slug !== current.slug) {
    sets.push("slug = ?");
    params.push(uniqueSlug(db, slugify(patch.slug), id));
  }

  if (!sets.length) return current;
  sets.push("updated_at = ?");
  params.push(new Date().toISOString());
  params.push(id);

  db.prepare(`UPDATE blocks SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  return getBlockById(id);
}

export function deleteBlock(id: string): boolean {
  const result = getDb().prepare("DELETE FROM blocks WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export interface AtlasStats {
  total: number;
  published: number;
  draft: number;
  byStructural: Record<string, number>;
  byInteraction: Record<string, number>;
}

export function getStats(): AtlasStats {
  const blocks = listBlocks({ status: "all" });
  const byStructural: Record<string, number> = {};
  const byInteraction: Record<string, number> = {};
  for (const b of blocks) {
    byStructural[b.structural] = (byStructural[b.structural] ?? 0) + 1;
    for (const i of b.interactions) byInteraction[i] = (byInteraction[i] ?? 0) + 1;
  }
  return {
    total: blocks.length,
    published: blocks.filter((b) => b.status === "published").length,
    draft: blocks.filter((b) => b.status === "draft").length,
    byStructural,
    byInteraction,
  };
}

export function allTags(blocks: Block[]): string[] {
  return [...new Set(blocks.flatMap((b) => b.tags))].sort((a, b) => a.localeCompare(b, "zh"));
}
