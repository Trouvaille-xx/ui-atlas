import type { DemoManifestEntry } from "../manifest";

/** 批次 C 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_C_MANIFEST: Record<string, DemoManifestEntry> = {
  "wheel-picker": {
    key: "wheel-picker",
    name: "Wheel picker",
    file: "batch-c/wheel-picker.tsx",
    note: "竖向滚轮带惯性，松手吸附到最近档位，选中项居中放大",
  },
};
