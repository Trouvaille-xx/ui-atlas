import type { DemoManifestEntry } from "../manifest";

/** 批次 L 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_L_MANIFEST: Record<string, DemoManifestEntry> = {
  "magnetic-filings": {
    key: "magnetic-filings",
    name: "Magnetic filings",
    file: "batch-l/magnetic-filings.tsx",
    note: "拖动磁铁，铁屑朝它排成放射状并聚拢，移开散回",
  },
  slinky: {
    key: "slinky",
    name: "Slinky",
    file: "batch-l/slinky.tsx",
    note: "拖动弹簧拉长、松手回弹震荡，也能往侧面甩",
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
  "paper-fold": {
    key: "paper-fold",
    name: "Paper fold",
    file: "batch-l/paper-fold.tsx",
    note: "按住信纸往左下拖，沿折痕依次折起，露出背面",
  },
};
