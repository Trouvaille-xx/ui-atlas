import type { DemoManifestEntry } from "../manifest";

/** 批次 L 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_L_MANIFEST: Record<string, DemoManifestEntry> = {
  "magnetic-filings": {
    key: "magnetic-filings",
    name: "Magnetic filings",
    file: "batch-l/magnetic-filings.tsx",
    note: "拖动条形磁铁，细针状铁屑排成放射状并聚拢",
  },
  "spring-panel": {
    key: "spring-panel",
    name: "Spring panel",
    file: "batch-l/spring-panel.tsx",
    note: "拖动面板拉扯变形，松手按弹簧动力学回中震荡",
  },
  "marble-settle": {
    key: "marble-settle",
    name: "Marble settle",
    file: "batch-l/marble-settle.tsx",
    note: "点一下弹珠落下互撞，最后安静停在碗底",
  },
  "magnetic-particles": {
    key: "magnetic-particles",
    name: "Magnetic particles",
    file: "batch-l/magnetic-particles.tsx",
    note: "光标把粒子吸成一团并绕着转，移开后带惯性散回",
  },
};
