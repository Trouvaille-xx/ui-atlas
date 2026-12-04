import type { DemoManifestEntry } from "../manifest";

/** 批次 K 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_K_MANIFEST: Record<string, DemoManifestEntry> = {
  "accordion-stack": {
    key: "accordion-stack",
    name: "Accordion stack",
    file: "batch-k/accordion-stack.tsx",
    note: "五张卡片像折扇一样展开，点某张抽到最上面",
  },
  "gravity-cards": {
    key: "gravity-cards",
    name: "Gravity cards",
    file: "batch-k/gravity-cards.tsx",
    note: "撒牌后五张卡片受重力落下，堆叠在底部",
  },
  "water-ripple": {
    key: "water-ripple",
    name: "Water ripple",
    file: "batch-k/water-ripple.tsx",
    note: "点击水面扩散出同心涟漪，可叠加",
  },
  "sand-pour": {
    key: "sand-pour",
    name: "Sand pour",
    file: "batch-k/sand-pour.tsx",
    note: "细沙落下堆成锥形沙丘，点一下翻转重来",
  },
  "dice-roll": {
    key: "dice-roll",
    name: "Dice roll",
    file: "batch-k/dice-roll.tsx",
    note: "骰子在空中翻滚后落地停住，显示点数",
  },
};
