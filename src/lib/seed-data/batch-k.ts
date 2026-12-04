import type { SeedBlock } from "./core";

/** 批次 K 的种子条目（accordion-stack / gravity-cards / water-ripple / sand-pour / dice-roll）。 */
export const BATCH_K_BLOCKS: SeedBlock[] = [
  {
    slug: "accordion-stack",
    title: "Accordion stack",
    summary: "五张卡片像折扇一样展开，点某张抽到最上面。",
    description:
      "五张卡片摞在底部，只露出最上面一张的标题与编号。点一下，整摞像折扇一样以底边为轴展开，卡片依次向两边倾斜、错开，露出每张的标题；再点合拢。展开时点某张卡，它会滑到最上面。展开角度与逐张错峰都能调。",
    usage: "需要展开一组并列内容、又不想用常规列表或 Tab 的地方。",
    structural: "card",
    interactions: ["press"],
    tags: ["cards", "fan", "stack", "press"],
    demoKind: "react",
    demoKey: "accordion-stack",
    htmlDemo: null,
    props: [
      {
        name: "spread",
        type: "number",
        defaultValue: "55",
        description: "展开角度，0 到 100。",
      },
      {
        name: "stagger",
        type: "number",
        defaultValue: "55",
        description: "逐张错峰，0 到 100。",
      },
    ],
    controls: [
      {
        key: "spread",
        label: "展开角度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "扇面打开多大",
      },
      {
        key: "stagger",
        label: "逐张错峰",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "每张卡晚多少",
      },
    ],
    prompt: `五张卡片摞在底部，只露出最上面一张的标题和编号。点一下，整摞像折扇一样以底边为轴展开，卡片依次向两边倾斜、错开，露出每张的标题；再点合拢。展开时点某张卡，它会滑到最上面。

展开角度调大，扇面张得更开；逐张错开调大，卡片一张接一张地开，更有节奏。合拢时顺序反过来。卡片之间不会互相挡住标题，每张都能点到。

适合展示一组并列的小卡片，又不想用普通列表或标签页的地方。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 490,
  },
  {
    slug: "gravity-cards",
    title: "Gravity cards",
    summary: "撒牌后五张卡片受重力落下，落地压扁再弹起，堆在底部。",
    description:
      "点「撒牌」，五张卡片从画面上方落下，越落越快，落地时轻轻压扁再弹起，最后交错堆在底部；再点一次重新撒。下落重力与落地回弹都能调，牌面有轻微歪斜与旋转，像真的从手里散落。",
    usage: "需要表现掉落、散落、堆叠，或给一组卡片一个开场动作的场景。",
    structural: "card",
    interactions: ["load", "press"],
    tags: ["cards", "gravity", "drop", "stack"],
    demoKind: "react",
    demoKey: "gravity-cards",
    htmlDemo: null,
    props: [
      {
        name: "gravity",
        type: "number",
        defaultValue: "55",
        description: "下落速度，0 到 100。",
      },
      {
        name: "bounce",
        type: "number",
        defaultValue: "55",
        description: "落地回弹，0 到 100。",
      },
    ],
    controls: [
      {
        key: "gravity",
        label: "重力",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "落得多快",
      },
      {
        key: "bounce",
        label: "落地回弹",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "弹几下、弹多高",
      },
    ],
    prompt: `点「撒牌」，五张卡片从画面上方落下，越落越快，落地时轻轻压扁再弹起，最后交错堆在底部。再点一次重新撒。

下落的重力调大，牌落得更急；落地回弹调大，压扁后弹得更高、晃得更久。每张牌下落的时间稍微错开，牌面带着一点旋转，堆起来时彼此歪着。落牌途中再点会在原地收走旧牌，从头顶重新撒一遍。

适合表现掉落、散落、堆叠，或给一组卡片一个开场动作的场景。牌面不会飞出画面，落定后还能再撒。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 500,
  },
  {
    slug: "water-ripple",
    title: "Water ripple",
    summary: "点击浅色水面扩散出钴蓝细环，可叠加，按住中心微微起伏。",
    description:
      "一块浅银灰的水面。点任意位置，从落点扩散出几圈钴蓝色细圆环，环越扩越宽、越淡，点击处留下一个很小的实心点作为落点；连点可以叠出很多处，水面互相穿过。按住不动时，指下有一小团光轻轻起伏。圈数间距与存活时长都能调。",
    usage: "需要安静的水面感、点击反馈，或给页面加一点呼吸的场景。",
    structural: "media",
    interactions: ["press"],
    tags: ["water", "ripple", "press", "calm"],
    demoKind: "react",
    demoKey: "water-ripple",
    htmlDemo: null,
    props: [
      {
        name: "ring",
        type: "number",
        defaultValue: "55",
        description: "圈数与间距，0 到 100。",
      },
      {
        name: "life",
        type: "number",
        defaultValue: "55",
        description: "存活时长，0 到 100。",
      },
    ],
    controls: [
      {
        key: "ring",
        label: "圈数 / 间距",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "涟漪几圈、隔多开",
      },
      {
        key: "life",
        label: "存活时长",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "涟漪多久淡去",
      },
    ],
    prompt: `一块浅银灰的水面。点任意位置，从落点扩散出几圈钴蓝色细圆环，环越扩越宽、越淡，点击处留下一个很小的实心点作为落点；连点可以叠出很多处，水面互相穿过。按住不动时，指下有一小团光轻轻起伏。

圈数调多，一次散开的环更多、更密；存活时长调长，涟漪散得更慢。浅色水面让蓝环看得清楚，却不会刺眼。涟漪只轻轻擦过水面，不会挡住下一次点击。

适合需要安静的水面感、点击反馈，或给页面加一点呼吸的场景。水面没有边框，只有细线在呼吸。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 510,
  },
  {
    slug: "sand-pour",
    title: "Sand pour",
    summary: "细沙从上方漏斗落下，在底部堆成锥形沙丘，点一下翻转重来。",
    description:
      "细沙从上方漏斗不停落下，在底部堆成一座锥形沙丘。随着沙丘变高，沙流越来越细，直到填满停住；点一下画面，沙漏翻转，重新从空开始堆。流速与颗粒粗细都能调。",
    usage: "需要表现积累、计时、倾倒，或给一个等待过程加画面感的场景。",
    structural: "media",
    interactions: ["load"],
    tags: ["sand", "hourglass", "pour", "accumulate"],
    demoKind: "react",
    demoKey: "sand-pour",
    htmlDemo: null,
    props: [
      {
        name: "rate",
        type: "number",
        defaultValue: "55",
        description: "流速，0 到 100。",
      },
      {
        name: "grain",
        type: "number",
        defaultValue: "55",
        description: "颗粒粗细，0 到 100。",
      },
    ],
    controls: [
      {
        key: "rate",
        label: "流速",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "沙子落得多快",
      },
      {
        key: "grain",
        label: "颗粒粗细",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "沙粒多大",
      },
    ],
    prompt: `细沙从上方漏斗不停落下，在底部堆成一座锥形沙丘。沙丘越堆越高，沙流越来越细，直到填满停住；点一下画面，沙漏翻转，重新从空开始堆。

流速调快，沙子落得更密；颗粒调粗，沙粒更大、沙丘爬升更快。沙丘是深色的锥形，边缘有细小的起伏，像自然堆出来的，而不是规整的圆锥，与白色背景对比清楚。

适合表现积累、计时、倾倒，或给一个等待过程加画面感的场景。沙流落点会随着沙丘升高而变短。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 520,
  },
  {
    slug: "dice-roll",
    title: "Dice roll",
    summary: "骰子在空中翻滚、落地弹跳后停住，显示新的点数。",
    description:
      "一颗白色骰子，点数用强调色。点一下，它在空中翻着跟头升起又落下，落地轻轻弹跳几下才停稳，朝上的一面给出新的点数；连续点会再掷一次。翻滚圈数与落地弹跳都能调。",
    usage: "抽签、随机结果、需要一点仪式感的决策场景。",
    structural: "feedback",
    interactions: ["press"],
    tags: ["dice", "roll", "random", "press"],
    demoKind: "react",
    demoKey: "dice-roll",
    htmlDemo: null,
    props: [
      {
        name: "turns",
        type: "number",
        defaultValue: "55",
        description: "翻滚圈数，0 到 100。",
      },
      {
        name: "bounce",
        type: "number",
        defaultValue: "55",
        description: "落地弹跳，0 到 100。",
      },
    ],
    controls: [
      {
        key: "turns",
        label: "翻滚圈数",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "在空中转多久",
      },
      {
        key: "bounce",
        label: "落地弹跳",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "落地弹多高",
      },
    ],
    prompt: `一颗白色骰子，蓝色点数。点一下，它在空中翻着跟头升起又落下，落地轻轻弹跳几下才停稳，朝上的一面给出新的点数；连续点会再掷一次。

翻滚圈数调多，它在空中转得更久；落地弹跳调大，停稳前会多弹两下。骰子的六个面都是同样的白底蓝点，落地后能清楚读到点数。掷出过程中再点不会打断，等它停稳后才接受下一次。

适合抽签、随机结果、需要一点仪式感的决策场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 530,
  },
];
