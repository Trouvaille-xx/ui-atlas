import Link from "next/link";
import type { Block } from "@/lib/types";
import { interactionLabel, structuralLabel } from "@/lib/taxonomy";
import { DemoPreview } from "./demo-preview";
import { ArrowUpRight } from "./icons";

export default function BlockCard({ block }: { block: Block }) {
  return (
    <article className="block-card">
      <div className="block-card__stage">
        <DemoPreview block={block} />
      </div>

      <div className="block-card__body">
        <div className="block-card__index mono">
          {structuralLabel(block.structural)}
        </div>
        <h3 className="block-card__title">
          <Link href={`/blocks/${block.slug}`} className="block-card__name">
            {block.title}
          </Link>
          <ArrowUpRight size={18} className="block-card__arrow" />
        </h3>
        <div className="block-card__foot">
          {block.interactions.map((interaction) => (
            <span className="tag" key={interaction}>
              {interactionLabel(interaction)}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
