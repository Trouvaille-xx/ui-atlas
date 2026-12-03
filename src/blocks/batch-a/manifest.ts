import type { DemoManifestEntry } from "../manifest";

/**
 * 批次 A 的 Demo 清单（纯元信息，不引 React）。
 * file 相对 src/blocks，用于详情页读取磁盘上的真实源码。
 */
export const BATCH_A_MANIFEST: Record<string, DemoManifestEntry> = {
  "swipe-deck": {
    key: "swipe-deck",
    name: "Swipe deck",
    file: "batch-a/swipe-deck.tsx",
    note: "横向拖动卡片跟手倾斜，松手过阈值飞出，下一张补位",
  },
  "radial-hold": {
    key: "radial-hold",
    name: "Radial hold",
    file: "batch-a/radial-hold.tsx",
    note: "长按展开扇形菜单，滑到哪一格亮哪一格，松手确认",
  },
};
