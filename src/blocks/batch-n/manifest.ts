import type { DemoManifestEntry } from "../manifest";

/** 批次 N 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_N_MANIFEST: Record<string, DemoManifestEntry> = {
  "balance-scale": {
    key: "balance-scale",
    name: "Balance scale",
    file: "batch-n/balance-scale.tsx",
    note: "把砝码拖到左右托盘，横梁按重量差倾斜，平衡时高亮",
  },
  "cloth-drape": {
    key: "cloth-drape",
    name: "Cloth drape",
    file: "batch-n/cloth-drape.tsx",
    note: "拖动布上的点拉起褶皱，松手自然垂坠回摆",
  },
  "balloon-inflate": {
    key: "balloon-inflate",
    name: "Balloon inflate",
    file: "batch-n/balloon-inflate.tsx",
    note: "按住气嘴充气，超出容量后炸开，松手回缩",
  },
  "cork-pop": {
    key: "cork-pop",
    name: "Cork pop",
    file: "batch-n/cork-pop.tsx",
    note: "向上拔瓶塞，阻力渐大，临界点弹出并冒雾",
  },
  "door-hinge": {
    key: "door-hinge",
    name: "Door hinge",
    file: "batch-n/door-hinge.tsx",
    note: "拖动门板开合，松手小幅回摆，双击关门",
  },
};
