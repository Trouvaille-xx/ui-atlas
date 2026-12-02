import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import CategoryList from "@/components/category-list";
import { listBlocks } from "@/lib/repo";
import { INTERACTIONS } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "按交互方式" };

export default function InteractionsIndexPage() {
  const blocks = listBlocks({ status: "published" });
  const counts = new Map<string, number>();
  for (const block of blocks) {
    for (const interaction of block.interactions) {
      counts.set(interaction, (counts.get(interaction) ?? 0) + 1);
    }
  }

  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell section" style={{ paddingBlockStart: "3rem" }}>
          <div className="section__head">
            <div className="stack" style={{ gap: "0.6rem" }}>
              <p className="eyebrow">axis · interaction</p>
              <h1 className="display--sm">按交互方式</h1>
            </div>
            <span className="mono">{INTERACTIONS.length} 类</span>
          </div>

          <CategoryList items={INTERACTIONS} base="/interactions" counts={counts} />

          <div className="cluster" style={{ marginBlockStart: "2.5rem" }}>
            <Link href="/components" className="btn btn--ghost btn--sm">
              按结构组件
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
