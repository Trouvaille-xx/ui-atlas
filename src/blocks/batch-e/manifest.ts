import type { DemoManifestEntry } from "../manifest";

/** 批次 E 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_E_MANIFEST: Record<string, DemoManifestEntry> = {
  "magnetic-button": {
    key: "magnetic-button",
    name: "Magnetic button",
    file: "batch-e/magnetic-button.tsx",
    note: "按钮被光标吸近，按下压扁再弹回",
  },
  "card-flip": {
    key: "card-flip",
    name: "Card flip",
    file: "batch-e/card-flip.tsx",
    note: "点按或拖动翻面，翻完带惯性小幅摇摆",
  },
};
