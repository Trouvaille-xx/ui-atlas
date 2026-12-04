import type { DemoManifestEntry } from "../manifest";

/** 批次 F 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_F_MANIFEST: Record<string, DemoManifestEntry> = {
  "stack-shuffle": {
    key: "stack-shuffle",
    name: "Stack shuffle",
    file: "batch-f/stack-shuffle.tsx",
    note: "牌堆按左上右下斜向叠放，点按或拖动把顶牌甩到底部",
  },
  "hold-record": {
    key: "hold-record",
    name: "Hold record",
    file: "batch-f/hold-record.tsx",
    note: "按住出波形与计时，松手显示时长，短按提示太短",
  },
};
