import type { SeedBlock } from "./core";

/** 批次 I 的种子条目（split-flap / paper-tear / ink-drop / domino-chain / spring-chain）。 */
export const BATCH_I_BLOCKS: SeedBlock[] = [
  {
    slug: "split-flap",
    title: "Split flap",
    summary: "机场翻牌屏：字符上下两片逐格翻出新词，可循环。",
    description:
      "一排深色字符格，每格中间一道细缝分上下两片。点下方按钮换词，每格上半片先向下翻倒、下半片再翻上来，带一点回弹，格子从左到右依次错开，词翻完停稳。词库循环，翻到最后再点回到第一个词。逐格延迟与翻页时长都可调。",
    usage: "状态词、倒计时标语、需要一点仪式感的文字切换。",
    structural: "feedback",
    interactions: ["load"],
    tags: ["flap", "board", "text", "load"],
    demoKind: "react",
    demoKey: "split-flap",
    htmlDemo: null,
    props: [
      {
        name: "delay",
        type: "number",
        defaultValue: "55",
        description: "逐格延迟，0 到 100；越大错峰越明显。",
      },
      {
        name: "flip",
        type: "number",
        defaultValue: "55",
        description: "翻页时长，0 到 100；越大越从容。",
      },
    ],
    controls: [
      {
        key: "delay",
        label: "逐格延迟",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "每格比前一格晚多少",
      },
      {
        key: "flip",
        label: "翻页时长",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "单格翻转的快慢",
      },
    ],
    prompt: `一排六个深色字符格，像老式机场翻牌屏。每个字符格中间有一道细缝，分上下两片。按下方的「下一个词」，每一格的上半片先向下翻倒，下半片再翻上来，带一点回弹；格子从左到右依次错开，一个词翻完停稳。词库循环，翻到最后再点会回到第一个词。

格子之间的错峰调大，翻动更从容；翻页调快，动作更利落。每个词只占六个字母，安静、克制。

适合展示状态词、倒计时标语、需要一点仪式感的文字切换。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 390,
  },
];
