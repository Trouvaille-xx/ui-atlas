"use client";

import type { Block } from "@/lib/types";
import { DEMO_REGISTRY } from "@/blocks/registry";

type PreviewBlock = Pick<
  Block,
  "demoKind" | "demoKey" | "htmlDemo" | "controls" | "title"
>;

function defaultsOf(block: PreviewBlock): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  for (const control of block.controls) {
    params[control.key] = control.defaultValue;
  }
  return params;
}

export function DemoPreview({ block }: { block: PreviewBlock }) {
  if (block.demoKind === "html") {
    if (!block.htmlDemo) return <div className="demo-missing">没有可预览的内容</div>;
    return (
      <iframe
        title={`${block.title} 预览`}
        srcDoc={block.htmlDemo}
        sandbox="allow-scripts"
      />
    );
  }

  const Demo = block.demoKey ? DEMO_REGISTRY[block.demoKey] : undefined;
  if (!Demo) return <div className="demo-missing">Demo 未接入</div>;
  return <Demo params={defaultsOf(block)} />;
}
