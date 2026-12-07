import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import BlockCard from "@/components/block-card";
import BrowseFilters from "@/components/browse-filters";
import ScrollRestore from "@/components/scroll-restore";
import { ChevronDown } from "@/components/icons";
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
      <ScrollRestore />
      <SiteHeader />
      <main className="page__main">
        <section className="shell landing">
          <p className="eyebrow rise">Atlas · interaction &amp; component</p>
          <h1 className="display landing__title rise rise-1">
            把交互效果，做成<em>可以拿走的一页</em>。
          </h1>
          <p className="lede rise rise-2">
            {allBlocks.length} 个亲手做过的手感样本，每一页都能直接玩。
          </p>
          <a className="landing__cue rise rise-3" href="#results">
            向下滚动看全部条目
            <ChevronDown size={18} />
          </a>
        </section>

        <section className="shell section browse-head-section">
          <div className="section__head">
            <div className="stack" style={{ gap: "0.4rem" }}>
              <p className="eyebrow">browse</p>
              <h2 className="section__title">全部条目</h2>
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
