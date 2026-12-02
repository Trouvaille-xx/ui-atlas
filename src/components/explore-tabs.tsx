"use client";

import Link from "next/link";
import { useState } from "react";
import type { Block, Category } from "@/lib/types";
import BlockCard from "./block-card";
import { ArrowUpRight } from "./icons";

type TabId = "featured" | "recent" | "interaction" | "structural";

const TABS: { id: TabId; label: string }[] = [
  { id: "featured", label: "精选" },
  { id: "recent", label: "最近" },
  { id: "interaction", label: "按交互" },
  { id: "structural", label: "按结构" },
];

export default function ExploreTabs({
  featured,
  recent,
  interactions,
  structurals,
  interactionCounts,
  structuralCounts,
}: {
  featured: Block[];
  recent: Block[];
  interactions: Category[];
  structurals: Category[];
  interactionCounts: Record<string, number>;
  structuralCounts: Record<string, number>;
}) {
  const [active, setActive] = useState<TabId>("featured");
  const index = TABS.findIndex((tab) => tab.id === active);

  return (
    <section className="shell section explore">
      <div className="explore__head">
        <div className="explore__head-copy">
          <p className="eyebrow">explore</p>
          <h2 className="explore__title">探索图鉴</h2>
        </div>

        <div className="explore__bar" role="tablist" aria-label="探索方式">
          <span
            className="explore__indicator"
            aria-hidden="true"
            style={{ "--tab-index": index } as React.CSSProperties}
          />
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              className="explore__tab"
              data-active={active === tab.id}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="explore__panel" key={active} role="tabpanel">
        {active === "featured" ? (
          <BlockGrid blocks={featured} />
        ) : active === "recent" ? (
          <BlockGrid blocks={recent} />
        ) : active === "interaction" ? (
          <AxisGrid kind="interaction" items={interactions} counts={interactionCounts} />
        ) : (
          <AxisGrid kind="structural" items={structurals} counts={structuralCounts} />
        )}
      </div>

      <Link href="/browse" className="explore__all">
        查看全部条目
        <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}

function BlockGrid({ blocks }: { blocks: Block[] }) {
  if (!blocks.length) {
    return (
      <div className="empty">
        <p className="empty__title">还没有条目</p>
        <Link href="/admin/blocks/new" className="btn btn--sm">
          新建一条
        </Link>
      </div>
    );
  }
  return (
    <div className="block-grid">
      {blocks.map((block, index) => (
        <div className="stagger" style={{ "--i": index } as React.CSSProperties} key={block.id}>
          <BlockCard block={block} />
        </div>
      ))}
    </div>
  );
}

function AxisGrid({
  kind,
  items,
  counts,
}: {
  kind: "interaction" | "structural";
  items: Category[];
  counts: Record<string, number>;
}) {
  const base = kind === "interaction" ? "/interactions" : "/components";
  return (
    <div className="axis-list">
      {items.map((item, index) => (
        <Link
          href={`${base}/${item.slug}`}
          className="axis-row stagger"
          style={{ "--i": index } as React.CSSProperties}
          key={item.slug}
        >
          <span className="axis-row__count mono">
            {String(counts[item.slug] ?? 0).padStart(2, "0")}
          </span>
          <span className="axis-row__label">{item.label}</span>
          <span className="axis-row__slug mono">{item.slug}</span>
          <span className="axis-row__arrow" aria-hidden="true">
            <ArrowUpRight size={20} />
          </span>
        </Link>
      ))}
    </div>
  );
}
