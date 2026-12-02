import type { Metadata } from "next";
import Link from "next/link";
import BlockForm from "@/components/admin/block-form";
import { ArrowLeft } from "@/components/icons";
import styles from "@/components/admin/admin.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "新建条目" };

export default function NewBlockPage() {
  return (
    <div className={styles.pageStack}>
      <div className="admin-head">
        <div className={styles.headText}>
          <p className="eyebrow">admin · 条目</p>
          <h1 className="admin-head__title">新建条目</h1>
        </div>
        <div className={styles.headActions}>
          <Link href="/admin" className="btn btn--ghost btn--sm">
            <ArrowLeft size={16} /> 返回列表
          </Link>
        </div>
      </div>

      <BlockForm mode="create" />
    </div>
  );
}
