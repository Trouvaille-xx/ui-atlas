import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import BlockCard from "@/components/block-card";
import BrowseFilters from "@/components/browse-filters";
import { listBlocks } from "@/lib/repo";
import { INTERACTIONS, STRUCTURALS } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "全部条目" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function BrowsePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const structural = first(params.structural);
  const interaction = first(params.interaction);

  const blocks = listBlocks({
    status: "published",
    q: q || undefined,
    structural: structural || undefined,
    interaction: interaction || undefined,
  });

  const allBlocks = listBlocks({ status: "published" });
  const structuralCounts = new Map<string, number>();
  const interactionCounts = new Map<string, number>();
  for (const block of allBlocks) {
    structuralCounts.set(block.structural, (structuralCounts.get(block.structural) ?? 0) + 1);
    for (const item of block.interactions) {
      interactionCounts.set(item, (interactionCounts.get(item) ?? 0) + 1);
    }
  }

  const structuralOptions = STRUCTURALS.filter(
    (item) => (structuralCounts.get(item.slug) ?? 0) > 0 || structural === item.slug,
  ).map((item) => ({
    slug: item.slug,
    label: item.label,
    count: structuralCounts.get(item.slug) ?? 0,
  }));

  const interactionOptions = INTERACTIONS.filter(
    (item) => (interactionCounts.get(item.slug) ?? 0) > 0 || interaction === item.slug,
  ).map((item) => ({
    slug: item.slug,
    label: item.label,
    count: interactionCounts.get(item.slug) ?? 0,
  }));

  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell section" style={{ paddingBlockStart: "2.5rem" }}>
          <div className="section__head">
            <div className="stack" style={{ gap: "0.6rem" }}>
              <p className="eyebrow">交互组件图鉴 · 全部条目</p>
              <h1 className="display--sm">UI Atlas</h1>
            </div>
            <span className="mono">{blocks.length} 条</span>
          </div>

          <BrowseFilters
            structuralOptions={structuralOptions}
            interactionOptions={interactionOptions}
          />

          <div id="results" className="browse-results">
            {blocks.length ? (
              <div className="block-grid">
                {blocks.map((block) => (
                  <BlockCard key={block.id} block={block} />
                ))}
              </div>
            ) : (
              <div className="empty">
                <p className="empty__title">没有匹配的条目</p>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => window.location.assign("/browse")}
                >
                  清空筛选
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
