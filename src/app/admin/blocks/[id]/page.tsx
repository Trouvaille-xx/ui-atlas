import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlockForm from "@/components/admin/block-form";
import { ArrowLeft, ArrowUpRight } from "@/components/icons";
import { getBlockById } from "@/lib/repo";
import styles from "@/components/admin/admin.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const block = getBlockById(id);
  return { title: block ? `编辑 ${block.title}` : "条目不存在" };
}

export default async function EditBlockPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const block = getBlockById(id);
  if (!block) notFound();

  const query = await searchParams;
  const justSaved = first(query.saved) === "1";

  return (
    <div className={styles.pageStack}>
      <div className="admin-head">
        <div className={styles.headText}>
          <p className="eyebrow">admin · 条目</p>
          <h1 className="admin-head__title">{block.title}</h1>
          <p className="mono">{block.slug}</p>
        </div>
        <div className={styles.headActions}>
          {block.status === "published" ? (
            <Link href={`/blocks/${block.slug}`} className="btn btn--sm" target="_blank">
              <ArrowUpRight size={16} /> 查看前台
            </Link>
          ) : null}
          <Link href="/admin" className="btn btn--ghost btn--sm">
            <ArrowLeft size={16} /> 返回列表
          </Link>
        </div>
      </div>

      <BlockForm
        key={block.id}
        mode="edit"
        block={block}
        blockId={block.id}
        justSaved={justSaved}
      />
    </div>
  );
}
