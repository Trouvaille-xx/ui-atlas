import type { Metadata } from "next";
import Link from "next/link";
import BlockTable from "@/components/admin/block-table";
import { Search } from "@/components/icons";
import { getStats, listBlocks } from "@/lib/repo";
import type { BlockStatus } from "@/lib/types";
import styles from "@/components/admin/admin.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "条目管理" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const statusParam = first(params.status);
  const status: BlockStatus | "all" =
    statusParam === "published" || statusParam === "draft" ? statusParam : "all";

  const stats = getStats();
  const blocks = listBlocks({ status, q: q || undefined });

  const hrefFor = (next: BlockStatus | "all") => {
    const query = new URLSearchParams();
    if (next !== "all") query.set("status", next);
    if (q) query.set("q", q);
    const search = query.toString();
    return search ? `/admin?${search}` : "/admin";
  };

  const statusOptions: Array<{ value: BlockStatus | "all"; label: string; count: number }> = [
    { value: "all", label: "全部", count: stats.total },
    { value: "published", label: "已发布", count: stats.published },
    { value: "draft", label: "草稿", count: stats.draft },
  ];

  return (
    <>
      <div className="admin-head">
        <div className={styles.headText}>
          <p className="eyebrow">admin · 条目</p>
          <h1 className="admin-head__title">条目管理</h1>
        </div>
        <div className={styles.headActions}>
          <span className="mono">{blocks.length} 条</span>
          <Link href="/admin/blocks/new" className="btn btn--primary">
            新建条目
          </Link>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat__value">{stats.total}</span>
          <span className="stat__label">全部</span>
        </div>
        <div className="stat">
          <span className="stat__value">{stats.published}</span>
          <span className="stat__label">已发布</span>
        </div>
        <div className="stat">
          <span className="stat__value">{stats.draft}</span>
          <span className="stat__label">草稿</span>
        </div>
      </div>

      <div className={styles.listControls}>
        <form className="admin-toolbar" action="/admin" method="get" role="search">
          <div className={styles.searchField}>
            <span className={styles.searchIcon} aria-hidden="true">
              <Search size={18} />
            </span>
            <input
              className={`input ${styles.searchInput}`}
              type="search"
              name="q"
              defaultValue={q}
              placeholder="搜标题、摘要、标签"
              aria-label="搜索条目"
            />
          </div>
          {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
          <button className="btn btn--primary" type="submit">
            搜索
          </button>
          {q ? (
            <Link
              href={status === "all" ? "/admin" : `/admin?status=${status}`}
              className="btn btn--ghost btn--sm"
            >
              清空
            </Link>
          ) : null}
        </form>

        <nav className="filter-row" aria-label="按状态筛选" style={{ borderBlockStart: 0 }}>
          {statusOptions.map((option) => (
            <Link
              key={option.value}
              href={hrefFor(option.value)}
              className="chip-link"
              data-active={status === option.value ? "true" : "false"}
            >
              {option.label}
              <span className="chip-link__count">{option.count}</span>
            </Link>
          ))}
        </nav>
      </div>

      {blocks.length ? (
        <BlockTable blocks={blocks} />
      ) : (
        <div className="empty">
          <p className="empty__title">没有匹配的条目</p>
          <p>{q || status !== "all" ? "换个关键词，或清空筛选。" : "还没有条目。"}</p>
        </div>
      )}
    </>
  );
}
