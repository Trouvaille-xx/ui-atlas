import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import BlockCard from "@/components/block-card";
import type { Block } from "@/lib/types";

export default function CollectionPage({
  eyebrow,
  title,
  description,
  blocks,
  filters,
  backHref = "/browse",
  backLabel = "全部条目",
}: {
  eyebrow: string;
  title: string;
  description: string;
  blocks: Block[];
  filters?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell section" style={{ paddingBlockStart: "2.5rem" }}>
          <Link href={backHref} className="mono">
            {backLabel}
          </Link>
          <div className="section__head" style={{ paddingBlockStart: "1.25rem" }}>
            <div className="stack" style={{ gap: "0.6rem" }}>
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="display--sm" style={{ fontFamily: "var(--font-display)", fontWeight: 400 }}>
                {title}
              </h1>
              <p className="lede">{description}</p>
            </div>
            <span className="mono">{blocks.length} 条</span>
          </div>

          {filters}

          {blocks.length > 0 ? (
            <div className="block-grid" style={{ paddingBlockStart: "1.5rem" }}>
              {blocks.map((block) => (
                <BlockCard key={block.id} block={block} />
              ))}
            </div>
          ) : (
            <div className="empty">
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
