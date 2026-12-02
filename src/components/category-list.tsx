import Link from "next/link";
import type { Category } from "@/lib/types";
import { ArrowUpRight } from "./icons";

/** 分类索引页：一行一个大分类，和首页「按交互 / 按结构」Tab 的视觉语言一致。 */
export default function CategoryList({
  items,
  base,
  counts,
}: {
  items: Category[];
  base: string;
  counts: Map<string, number>;
}) {
  return (
    <div className="category-list">
      {items.map((item, index) => (
        <Link
          href={`${base}/${item.slug}`}
          className="category-row stagger"
          style={{ "--i": index } as React.CSSProperties}
          key={item.slug}
        >
          <span className="category-row__count mono">
            {String(counts.get(item.slug) ?? 0).padStart(2, "0")}
          </span>
          <span className="category-row__label">{item.label}</span>
          <span className="category-row__slug mono">{item.slug}</span>
          <span className="category-row__arrow" aria-hidden="true">
            <ArrowUpRight size={20} />
          </span>
        </Link>
      ))}
    </div>
  );
}
