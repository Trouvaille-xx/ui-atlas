import type { DemoManifestEntry } from "../manifest";

/** 批次 O 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_O_MANIFEST: Record<string, DemoManifestEntry> = {
  "blind-pull": {
    key: "blind-pull",
    name: "Blind pull",
    file: "batch-o/blind-pull.tsx",
    note: "拉绳带动百叶依次翻转，光一点点透进来，松手绳头回弹",
  },
  typewriter: {
    key: "typewriter",
    name: "Typewriter",
    file: "batch-o/typewriter.tsx",
    note: "字锤敲下字符才落纸，满行自动换行并闪铃",
  },
  "vinyl-scratch": {
    key: "vinyl-scratch",
    name: "Vinyl scratch",
    file: "batch-o/vinyl-scratch.tsx",
    note: "搓动唱盘带惯性旋转，快转时泛起波纹，松手缓慢停转",
  },
  xylophone: {
    key: "xylophone",
    name: "Xylophone",
    file: "batch-o/xylophone.tsx",
    note: "点按琴键下沉、邻居共振，连续点按有连击感",
  },
  "brush-stroke": {
    key: "brush-stroke",
    name: "Brush stroke",
    file: "batch-o/brush-stroke.tsx",
    note: "拖动画笔，快慢决定笔画粗细与墨色浓淡",
  },
};
