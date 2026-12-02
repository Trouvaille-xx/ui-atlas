"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Block } from "@/lib/types";
import { structuralLabel } from "@/lib/taxonomy";
import { formatDate } from "@/lib/utils";
import { Eye, Pencil, Trash } from "@/components/icons";
import { EyeOff } from "./icons";
import styles from "./admin.module.css";

type BlockTableProps = {
  blocks: Block[];
};

export default function BlockTable({ blocks }: BlockTableProps) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggleStatus(block: Block) {
    if (busyId) return;
    setBusyId(block.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/blocks/${block.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: block.status === "published" ? "draft" : "published" }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "操作失败，请重试");
        return;
      }
      router.refresh();
    } catch {
      setError("网络错误，请重试");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(block: Block) {
    if (busyId) return;
    setBusyId(block.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/blocks/${block.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "删除失败，请重试");
        return;
      }
      setConfirmId(null);
      router.refresh();
    } catch {
      setError("网络错误，请重试");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className={styles.tableArea}>
      {error ? (
        <p className={styles.errorBanner} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.tableWrap}>
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">标题</th>
              <th scope="col">slug</th>
              <th scope="col">结构</th>
              <th scope="col">状态</th>
              <th scope="col">更新时间</th>
              <th scope="col" className={styles.actionsHead}>
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => {
              const busy = busyId === block.id;
              return (
                <tr key={block.id}>
                  <td>
                    <Link href={`/admin/blocks/${block.id}`} className="admin-table__title">
                      {block.title}
                    </Link>
                  </td>
                  <td>
                    <span className="admin-table__slug">{block.slug}</span>
                  </td>
                  <td>{structuralLabel(block.structural)}</td>
                  <td>
                    <span className="status-pill" data-status={block.status}>
                      {block.status === "published" ? "已发布" : "草稿"}
                    </span>
                  </td>
                  <td className="mono">{formatDate(block.updatedAt)}</td>
                  <td>
                    <div className="admin-table__actions">
                      <Link
                        href={`/admin/blocks/${block.id}`}
                        className="btn btn--ghost btn--sm"
                        aria-label={`编辑 ${block.title}`}
                      >
                        <Pencil size={15} /> 编辑
                      </Link>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => toggleStatus(block)}
                        disabled={busy}
                      >
                        {block.status === "published" ? <EyeOff size={15} /> : <Eye size={15} />}
                        {block.status === "published" ? "下架" : "发布"}
                      </button>
                      {confirmId === block.id ? (
                        <>
                          <button
                            type="button"
                            className={`btn btn--danger btn--sm ${styles.dangerButton}`}
                            onClick={() => remove(block)}
                            disabled={busy}
                          >
                            确认删除
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setConfirmId(null)}
                            disabled={busy}
                          >
                            取消
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className={`btn btn--danger btn--sm ${styles.dangerButton}`}
                          onClick={() => setConfirmId(block.id)}
                          disabled={busy}
                        >
                          <Trash size={15} /> 删除
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
