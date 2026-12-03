import type { DemoManifestEntry } from "../manifest";

/** 批次 E 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_E_MANIFEST: Record<string, DemoManifestEntry> = {
  "magnetic-button": {
    key: "magnetic-button",
    name: "Magnetic button",
    file: "batch-e/magnetic-button.tsx",
    note: "按钮被光标吸近，按下压扁再弹回",
  },
  "pull-refresh": {
    key: "pull-refresh",
    name: "Pull refresh",
    file: "batch-e/pull-refresh.tsx",
    note: "下拉列表出现箭头与橡皮筋，过阈值进入刷新",
  },
  "scrub-timeline": {
    key: "scrub-timeline",
    name: "Scrub timeline",
    file: "batch-e/scrub-timeline.tsx",
    note: "拖动游标擦洗画面，松手吸附到最近一帧",
  },
  "rubber-band-scroll": {
    key: "rubber-band-scroll",
    name: "Rubber band scroll",
    file: "batch-e/rubber-band-scroll.tsx",
    note: "内部滚动越界时整块内容被拉伸，松手回弹",
  },
  "card-flip": {
    key: "card-flip",
    name: "Card flip",
    file: "batch-e/card-flip.tsx",
    note: "点按或拖动翻面，过一半自动翻完",
  },
};
