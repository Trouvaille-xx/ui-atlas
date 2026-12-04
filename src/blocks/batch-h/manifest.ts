import type { DemoManifestEntry } from "../manifest";

/** 批次 H 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_H_MANIFEST: Record<string, DemoManifestEntry> = {
  "type-scramble": {
    key: "type-scramble",
    name: "Type scramble",
    file: "batch-h/type-scramble.tsx",
    note: "文字先乱码闪烁、再逐字归位，输入即重播",
  },
  "count-odometer": {
    key: "count-odometer",
    name: "Count odometer",
    file: "batch-h/count-odometer.tsx",
    note: "数字逐位滚到目标值，低位先滚，按钮换目标",
  },
  "accordion-peek": {
    key: "accordion-peek",
    name: "Accordion peek",
    file: "batch-h/accordion-peek.tsx",
    note: "悬停展开预览、其余行压缩，点击可固定",
  },
  "drag-trash": {
    key: "drag-trash",
    name: "Drag trash",
    file: "batch-h/drag-trash.tsx",
    note: "拖行到垃圾桶删除，靠近时开盖，拖回回弹",
  },
};
