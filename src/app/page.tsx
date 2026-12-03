import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ExploreTabs from "@/components/explore-tabs";
import { listBlocks, getStats } from "@/lib/repo";
import { INTERACTIONS, STRUCTURALS } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const blocks = listBlocks({ status: "published" });
  const stats = getStats();
  const featured = blocks.filter((block) => block.featured).slice(0, 6);
  const recent = blocks.filter((block) => !block.featured).slice(0, 6);
  const usedInteractions = INTERACTIONS.filter((c) => (stats.byInteraction[c.slug] ?? 0) > 0);
  const usedStructurals = STRUCTURALS.filter((c) => (stats.byStructural[c.slug] ?? 0) > 0);

  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell hero">
          <p className="eyebrow rise">Atlas · interaction &amp; component</p>
          <h1 className="display hero__title rise rise-1">
            把交互效果，做成<em>可以拿走的一页</em>。
          </h1>
          <p className="lede rise rise-2">一个会反复翻的 UI 手感图鉴。</p>

          <div className="hero__foot rise rise-3">
            <div className="stats">
              <div className="stat">
                <span className="stat__value">{stats.published}</span>
                <span className="stat__label">已收录</span>
              </div>
              <div className="stat">
                <span className="stat__value">{usedInteractions.length}</span>
                <span className="stat__label">交互方式</span>
              </div>
              <div className="stat">
                <span className="stat__value">{usedStructurals.length}</span>
                <span className="stat__label">结构组件</span>
              </div>
            </div>
            <Link href="/browse" className="btn btn--primary hero__cta">
              进入图鉴
            </Link>
          </div>
        </section>

        <ExploreTabs
          featured={featured.length ? featured : blocks.slice(0, 6)}
          recent={recent}
          interactions={usedInteractions}
          structurals={usedStructurals}
          interactionCounts={stats.byInteraction}
          structuralCounts={stats.byStructural}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
