import type { DemoManifestEntry } from "../manifest";

/**
 * 批次 D 的 Demo 清单（纯元信息，不引 React）。
 * file 相对 src/blocks，用于详情页读取磁盘上的真实源码。
 */
export const BATCH_D_MANIFEST: Record<string, DemoManifestEntry> = {
  "meter-bars": {
    key: "meter-bars",
    name: "Meter bars",
    file: "batch-d/meter-bars.tsx",
    note: "条形依次生长、总计累加，悬浮某条看数值与占比",
  },
  "image-compare": {
    key: "image-compare",
    name: "Image compare",
    file: "batch-d/image-compare.tsx",
    note: "自绘前后对比，拖竖线揭示差异，双击手柄复位",
  },
  "meme-caption": {
    key: "meme-caption",
    name: "Meme caption",
    file: "batch-d/meme-caption.tsx",
    note: "自绘梗图，输入台词实时压字，字号随字数自适应",
  },
};
