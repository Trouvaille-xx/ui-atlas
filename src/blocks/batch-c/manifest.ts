import type { DemoManifestEntry } from "../manifest";

/**
 * 批次 C 的 Demo 清单（纯元信息，不引 React）。
 * file 相对 src/blocks，用于详情页读取磁盘上的真实源码。
 */
export const BATCH_C_MANIFEST: Record<string, DemoManifestEntry> = {
  "inline-edit": {
    key: "inline-edit",
    name: "Inline edit",
    file: "batch-c/inline-edit.tsx",
    note: "点单元格就地编辑，Enter 提交、Esc 取消，空值被红边拦下",
  },
  "command-palette": {
    key: "command-palette",
    name: "Command palette",
    file: "batch-c/command-palette.tsx",
    note: "输入即过滤命令，方向键选中、Enter 执行，分组与空状态齐全",
  },
  "wheel-picker": {
    key: "wheel-picker",
    name: "Wheel picker",
    file: "batch-c/wheel-picker.tsx",
    note: "竖向滚轮带惯性，松手吸附并把选中项居中放大",
  },
};
