import type { DemoManifestEntry } from "../manifest";

/** 批次 G 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_G_MANIFEST: Record<string, DemoManifestEntry> = {
  slingshot: {
    key: "slingshot",
    name: "Slingshot",
    file: "batch-g/slingshot.tsx",
    note: "拉皮筋瞄准，松手小球沿虚线飞出并反弹",
  },
  "scratch-reveal": {
    key: "scratch-reveal",
    name: "Scratch reveal",
    file: "batch-g/scratch-reveal.tsx",
    note: "拖动刮开覆盖层，露出兑奖文字并自动全揭",
  },
  "drag-select": {
    key: "drag-select",
    name: "Drag select",
    file: "batch-g/drag-select.tsx",
    note: "拖出选框圈住方块，松开保持选择",
  },
  "split-resize": {
    key: "split-resize",
    name: "Split resize",
    file: "batch-g/split-resize.tsx",
    note: "拖动分隔条调整两栏宽度，双击复位",
  },
  "swipe-actions": {
    key: "swipe-actions",
    name: "Swipe actions",
    file: "batch-g/swipe-actions.tsx",
    note: "列表行左滑吸出编辑与删除操作",
  },
};
