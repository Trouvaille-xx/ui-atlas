import type { DemoManifestEntry } from "../manifest";

/** 批次 J 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_J_MANIFEST: Record<string, DemoManifestEntry> = {
  "elastic-grid": {
    key: "elastic-grid",
    name: "Elastic grid",
    file: "batch-j/elastic-grid.tsx",
    note: "光标撑开方格点阵，格子让位、点按会弹一下",
  },
  "fold-panel": {
    key: "fold-panel",
    name: "Fold panel",
    file: "batch-j/fold-panel.tsx",
    note: "拖动把面板沿中线对折，背面露出另一层内容",
  },
  "sticker-peel": {
    key: "sticker-peel",
    name: "Sticker peel",
    file: "batch-j/sticker-peel.tsx",
    note: "光标掀贴纸角，点击撕下，可再贴回去",
  },
  "rubber-stamp": {
    key: "rubber-stamp",
    name: "Rubber stamp",
    file: "batch-j/rubber-stamp.tsx",
    note: "按住盖章，纸面震动，留下歪斜印记可叠印",
  },
  "wave-text": {
    key: "wave-text",
    name: "Wave text",
    file: "batch-j/wave-text.tsx",
    note: "光标扫过标题，字符起伏成一道推进的波",
  },
};
