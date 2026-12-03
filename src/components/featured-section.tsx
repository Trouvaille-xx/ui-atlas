import Link from "next/link";
import type { Block } from "@/lib/types";
import BlockCard from "./block-card";
import { ArrowUpRight } from "./icons";

/** 首页精选：一组卡片 + 一个去全量列表的入口。 */
export default function FeaturedSection({ blocks }: { blocks: Block[] }) {
  return (
    <section className="shell section explore">
      <div className="explore__head">
        <div className="explore__head-copy">
          <p className="eyebrow">explore</p>
          <h2 className="explore__title">精选条目</h2>
        </div>
      </div>

      <div className="explore__panel">
        {blocks.length ? (
          <div className="block-grid">
            {blocks.map((block, index) => (
              <div
                className="stagger"
                style={{ "--i": index } as React.CSSProperties}
                key={block.id}
              >
                <BlockCard block={block} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            <p className="empty__title">还没有条目</p>
            <Link href="/admin/blocks/new" className="btn btn--sm">
              新建一条
            </Link>
          </div>
        )}
      </div>

      <Link href="/browse" className="explore__all">
        查看全部条目
        <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
