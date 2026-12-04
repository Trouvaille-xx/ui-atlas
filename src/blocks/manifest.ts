/**
 * Demo 清单：只放元信息，不引入 React 组件，
 * 这样后台与服务端页面也能安全读取（用于下拉选择、读取源码文件）。
 */
import { BATCH_A_MANIFEST } from "./batch-a/manifest";
import { BATCH_B_MANIFEST } from "./batch-b/manifest";
import { BATCH_C_MANIFEST } from "./batch-c/manifest";
import { BATCH_D_MANIFEST } from "./batch-d/manifest";
import { BATCH_E_MANIFEST } from "./batch-e/manifest";
import { BATCH_F_MANIFEST } from "./batch-f/manifest";
import { BATCH_G_MANIFEST } from "./batch-g/manifest";
import { BATCH_H_MANIFEST } from "./batch-h/manifest";
import { BATCH_I_MANIFEST } from "./batch-i/manifest";
import { BATCH_J_MANIFEST } from "./batch-j/manifest";
import { BATCH_K_MANIFEST } from "./batch-k/manifest";
import { BATCH_L_MANIFEST } from "./batch-l/manifest";
import { BATCH_M_MANIFEST } from "./batch-m/manifest";
import { BATCH_N_MANIFEST } from "./batch-n/manifest";
import { BATCH_O_MANIFEST } from "./batch-o/manifest";
import { BATCH_P_MANIFEST } from "./batch-p/manifest";

export interface DemoManifestEntry {
  key: string;
  name: string;
  file: string;
  /** 后台下拉里显示的一句话，说明这个 Demo 演示了什么。 */
  note: string;
}

const CORE_MANIFEST: Record<string, DemoManifestEntry> = {
  "magnet-select": {
    key: "magnet-select",
    name: "Magnetic select",
    file: "magnet-select.tsx",
    note: "点按选择，选中项膨胀、邻居被推开，芯片朝光标倾斜",
  },
  "elastic-slider": {
    key: "elastic-slider",
    name: "Elastic slider",
    file: "elastic-slider.tsx",
    note: "拖动时刻度轨道被拉伸、松手回弹到最近刻度，方向键也能调",
  },
  "jelly-tabs": {
    key: "jelly-tabs",
    name: "Jelly tabs",
    file: "jelly-tabs.tsx",
    note: "切换标签时指示块先挤压再弹到目标，带一点拖尾惯性",
  },
  "hover-dock": {
    key: "hover-dock",
    name: "Hover dock",
    file: "hover-dock.tsx",
    note: "图标按光标距离放大、邻居跟涨，触屏回落到点击选中",
  },
  "morph-loader": {
    key: "morph-loader",
    name: "Morph loader",
    file: "morph-loader.tsx",
    note: "圆、方、三角、星形之间连续变形的加载指示器",
  },
};

export const DEMO_MANIFEST: Record<string, DemoManifestEntry> = {
  ...CORE_MANIFEST,
  ...BATCH_A_MANIFEST,
  ...BATCH_B_MANIFEST,
  ...BATCH_C_MANIFEST,
  ...BATCH_D_MANIFEST,
  ...BATCH_E_MANIFEST,
  ...BATCH_F_MANIFEST,
  ...BATCH_G_MANIFEST,
  ...BATCH_H_MANIFEST,
  ...BATCH_I_MANIFEST,
  ...BATCH_J_MANIFEST,
  ...BATCH_K_MANIFEST,
  ...BATCH_L_MANIFEST,
  ...BATCH_M_MANIFEST,
  ...BATCH_N_MANIFEST,
  ...BATCH_O_MANIFEST,
  ...BATCH_P_MANIFEST,
};

export function listDemoEntries(): DemoManifestEntry[] {
  return Object.values(DEMO_MANIFEST).sort((a, b) => a.key.localeCompare(b.key));
}

export function getDemoEntry(key: string | null): DemoManifestEntry | null {
  if (!key) return null;
  return DEMO_MANIFEST[key] ?? null;
}
