import type { DemoManifestEntry } from "../manifest";

/** 批次 I 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_I_MANIFEST: Record<string, DemoManifestEntry> = {
  "split-flap": {
    key: "split-flap",
    name: "Split flap",
    file: "batch-i/split-flap.tsx",
    note: "机场翻牌屏，字符逐格翻出新词，可循环",
  },
};
