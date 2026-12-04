import type { DemoManifestEntry } from "../manifest";

/** 批次 M 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_M_MANIFEST: Record<string, DemoManifestEntry> = {
  zipper: {
    key: "zipper",
    name: "Zipper",
    file: "batch-m/zipper.tsx",
    note: "拖动拉链头，齿一排排咬合或分开",
  },
  "bubble-wrap": {
    key: "bubble-wrap",
    name: "Bubble wrap",
    file: "batch-m/bubble-wrap.tsx",
    note: "点或拖过气泡膜，逐个按破，可重铺",
  },
  "pin-art": {
    key: "pin-art",
    name: "Pin art",
    file: "batch-m/pin-art.tsx",
    note: "按住拖动，针板被顶出浮雕，松手缓慢回落",
  },
  "gear-train": {
    key: "gear-train",
    name: "Gear train",
    file: "batch-m/gear-train.tsx",
    note: "三个咬合的齿轮，转一个其余按齿比反着转",
  },
  pulley: {
    key: "pulley",
    name: "Pulley",
    file: "batch-m/pulley.tsx",
    note: "下拉绳端提起重物，松手落下回弹",
  },
};
