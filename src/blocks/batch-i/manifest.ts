import type { DemoManifestEntry } from "../manifest";

/** 批次 I 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_I_MANIFEST: Record<string, DemoManifestEntry> = {
  "split-flap": {
    key: "split-flap",
    name: "Split flap",
    file: "batch-i/split-flap.tsx",
    note: "机场翻牌屏，字符逐格翻出新词，可循环",
  },
  "paper-tear": {
    key: "paper-tear",
    name: "Paper tear",
    file: "batch-i/paper-tear.tsx",
    note: "按住一侧撕开卡片，锯齿裂口带着毛边分开",
  },
  "ink-drop": {
    key: "ink-drop",
    name: "Ink drop",
    file: "batch-i/ink-drop.tsx",
    note: "点击落墨，墨迹扩散后收缩淡去，可叠加",
  },
  "domino-chain": {
    key: "domino-chain",
    name: "Domino chain",
    file: "batch-i/domino-chain.tsx",
    note: "点第一片，整排骨牌依次倒下并回弹",
  },
  "spring-chain": {
    key: "spring-chain",
    name: "Spring chain",
    file: "batch-i/spring-chain.tsx",
    note: "拖动末端圆点，整条链子像弹簧一样跟随回弹",
  },
};
