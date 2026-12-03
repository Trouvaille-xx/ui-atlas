import type { DemoManifestEntry } from "../manifest";

/** 批次 D 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_D_MANIFEST: Record<string, DemoManifestEntry> = {
  "meter-bars": {
    key: "meter-bars",
    name: "Meter bars",
    file: "batch-d/meter-bars.tsx",
    note: "条形从 0 生长并回弹，悬浮某条时显示数值与占比",
  },
  "image-compare": {
    key: "image-compare",
    name: "Image compare",
    file: "batch-d/image-compare.tsx",
    note: "竖向手柄揭示前后画面，可调跟随延迟，双击回中",
  },
};
