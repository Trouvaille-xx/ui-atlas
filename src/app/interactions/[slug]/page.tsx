import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import BlockCard from "@/components/block-card";
import { listBlocks } from "@/lib/repo";
import { findCategory, INTERACTIONS } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = findCategory(slug);
  return { title: category ? `${category.label} · 交互方式` : "未找到分类" };
}

export default async function InteractionPage({ params }: PageProps) {
  const { slug } = await params;
  const category = INTERACTIONS.find((item) => item.slug === slug);
  if (!category) notFound();

  const blocks = listBlocks({ status: "published", interaction: slug });
  const all = listBlocks({ status: "published" });

  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell section" style={{ paddingBlockStart: "2.5rem" }}>
          <Link href="/interactions" className="mono">
            按交互方式
          </Link>
          <div className="section__head" style={{ paddingBlockStart: "1.25rem" }}>
            <div className="stack" style={{ gap: "0.6rem" }}>
              <p className="eyebrow">interaction · {category.slug}</p>
              <h1 className="display--sm">{category.label}</h1>
            </div>
            <span className="mono">{blocks.length} 条</span>
          </div>

          <nav className="filter-row" aria-label="切换交互方式" style={{ borderBlockStart: 0 }}>
            {INTERACTIONS.map((item) => {
              const count = all.filter((block) => block.interactions.includes(item.slug)).length;
              return (
                <Link
                  key={item.slug}
                  href={`/interactions/${item.slug}`}
                  className="chip-link"
                  data-active={item.slug === slug ? "true" : "false"}
                >
                  {item.label}
                  <span className="chip-link__count">{count}</span>
                </Link>
              );
            })}
          </nav>

          {blocks.length ? (
            <div className="block-grid" style={{ paddingBlockStart: "1.75rem" }}>
              {blocks.map((block) => (
                <BlockCard key={block.id} block={block} />
              ))}
            </div>
          ) : (
            <div className="empty" style={{ marginBlockStart: "1.75rem" }}>
              <p className="empty__title">这一类还没有条目</p>
              <Link href="/admin/blocks/new" className="btn btn--sm">
                新建一条
              </Link>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
