import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedBlocks } from "./seed";

/**
 * 本地库用 Node 内置的 node:sqlite，不需要原生扩展、不需要额外服务。
 * 部署到服务器时只要把 ATLAS_DATA_DIR 指到持久化目录即可。
 */

const DATA_DIR = process.env.ATLAS_DATA_DIR
  ? path.resolve(process.env.ATLAS_DATA_DIR)
  : path.join(process.cwd(), ".data");

const DB_FILE = path.join(DATA_DIR, "atlas.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blocks (
  id            TEXT PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  summary       TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  usage         TEXT NOT NULL DEFAULT '',
  structural    TEXT NOT NULL,
  interactions  TEXT NOT NULL DEFAULT '[]',
  tags          TEXT NOT NULL DEFAULT '[]',
  demo_kind     TEXT NOT NULL DEFAULT 'react',
  demo_key      TEXT,
  html_demo     TEXT,
  props         TEXT NOT NULL DEFAULT '[]',
  controls      TEXT NOT NULL DEFAULT '[]',
  prompt        TEXT NOT NULL DEFAULT '',
  source_code   TEXT,
  license       TEXT NOT NULL DEFAULT 'MIT',
  status        TEXT NOT NULL DEFAULT 'draft',
  featured      INTEGER NOT NULL DEFAULT 0,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_blocks_status     ON blocks(status);
CREATE INDEX IF NOT EXISTS idx_blocks_structural ON blocks(structural);
CREATE INDEX IF NOT EXISTS idx_blocks_sort       ON blocks(sort_order, created_at);
`;

type GlobalDb = typeof globalThis & { __atlasDb?: DatabaseSync };

function open(): DatabaseSync {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  return db;
}

export function getDb(): DatabaseSync {
  const g = globalThis as GlobalDb;
  if (!g.__atlasDb) {
    g.__atlasDb = open();
  }
  // 每次取库都补齐种子条目：已存在的 slug 不会被覆盖，后台改动始终保留。
  // 这样开发期往 seed-data 里加条目，不重启也能在页面里看到。
  seedBlocks(g.__atlasDb);
  return g.__atlasDb;
}

export function dbFilePath(): string {
  return DB_FILE;
}
