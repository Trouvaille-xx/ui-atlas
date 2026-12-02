import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Viewer from "@/components/viewer";
import PropsTable from "@/components/props-table";
import BlockCard from "@/components/block-card";
import { getBlockBySlug, listBlocks } from "@/lib/repo";
import { interactionLabel, structuralLabel } from "@/lib/taxonomy";
import { readDemoSource } from "@/lib/source";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const block = getBlockBySlug(slug);
  if (!block) return { title: "条目不存在" };
  return {
    title: `${block.title} · ${structuralLabel(block.structural)}`,
    description: block.summary,
  };
}

export default async function BlockDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const block = getBlockBySlug(slug);
  if (!block || (block.status !== "published" && process.env.NODE_ENV === "production")) {
    notFound();
  }

  const source = readDemoSource(block);
  const related = listBlocks({ status: "published" })
    .filter(
      (item) =>
        item.id !== block.id &&
        (item.structural === block.structural ||
          item.interactions.some((i) => block.interactions.includes(i))),
    )
    .slice(0, 3);

  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <div className="shell">
          <Viewer
            block={block}
            source={source}
            updated={formatDate(block.updatedAt)}
            structuralLabel={structuralLabel(block.structural)}
            interactionLabels={block.interactions.map(interactionLabel)}
          />
        </div>

        <section className="shell section">
          <div className="section__head">
            <h2 className="section__title">参数</h2>
            <span className="mono">{block.props.length} 个</span>
          </div>
          <PropsTable props={block.props} />
        </section>

        {related.length > 0 && (
          <section className="shell section">
            <div className="section__head">
              <h2 className="section__title">相邻条目</h2>
              <Link href="/browse" className="section__more">
                全部条目
              </Link>
            </div>
            <div className="block-grid">
              {related.map((item) => (
                <BlockCard key={item.id} block={item} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
