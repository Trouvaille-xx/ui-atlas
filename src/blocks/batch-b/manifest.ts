import type { DemoManifestEntry } from "../manifest";

/**
 * 批次 B 的 Demo 清单（纯元信息，不引 React）。
 * file 相对 src/blocks，用于详情页读取磁盘上的真实源码。
 */
export const BATCH_B_MANIFEST: Record<string, DemoManifestEntry> = {
  "drag-reorder": {
    key: "drag-reorder",
    name: "Drag reorder",
    file: "batch-b/drag-reorder.tsx",
    note: "按住行拖动重排，落位带弹性，插入位置浮出指示线",
  },
  "sheet-drawer": {
    key: "sheet-drawer",
    name: "Sheet drawer",
    file: "batch-b/sheet-drawer.tsx",
    note: "底部抽屉三档吸附，拖把手调高度，遮罩随档位加深",
  },
  "scroll-reveal": {
    key: "scroll-reveal",
    name: "Scroll reveal",
    file: "batch-b/scroll-reveal.tsx",
    note: "容器内滚动，段落错峰浮现，右侧进度条与完成标记",
  },
};
