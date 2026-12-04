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
  {
    slug: "paper-tear",
    title: "Paper tear",
    summary: "按住卡片一侧撕开，锯齿裂口带着毛边分开，双击复位。",
    description:
      "一张白色卡片，中间偏上有一道浅浅的锯齿撕痕。按住任意一侧横向拖动，裂口从顶端以不规则锯齿向下延伸，两半各自带着毛边向左右分开；拖得越多撕得越深，松手停在原地，双击卡片回到完好。锯齿密度与初始撕痕长度都能调。",
    usage: "优惠券、卡片式内容、需要用一个动作表达破坏或揭开的场景。",
    structural: "card",
    interactions: ["drag"],
    tags: ["paper", "tear", "card", "drag"],
    demoKind: "react",
    demoKey: "paper-tear",
    htmlDemo: null,
    props: [
      {
        name: "rough",
        type: "number",
        defaultValue: "55",
        description: "锯齿密度，0 到 100；越大裂口越碎。",
      },
      {
        name: "tension",
        type: "number",
        defaultValue: "55",
        description: "初始撕痕长度，0 到 100。",
      },
    ],
    controls: [
      {
        key: "rough",
        label: "锯齿密度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "裂口的细碎程度",
      },
      {
        key: "tension",
        label: "初始撕痕",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "一开始裂开多深",
      },
    ],
    prompt: `一张白色卡片，中间偏上有一道浅浅的锯齿撕痕。按住卡片任意一侧横向拖动，裂口从顶端以不规则锯齿向下延伸，两半各自带着毛边向左右分开；拖得越多撕得越深，松手停在原地，双击卡片回到完好状态。

锯齿密度调高，裂口更碎更像纸；初始撕痕调长，一开始就裂得更深。撕开的地方能看见卡片正面的标题与一行小字被劈成两半。

适合优惠券、卡片式内容、需要用一个动作表达「破坏 / 揭开」的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 400,
  },
  {
    slug: "ink-drop",
    title: "Ink drop",
    summary: "点击落墨，墨迹以不规则边缘扩散、收缩淡去，可连续叠加。",
    description:
      "一张安静的白纸，点哪里就在哪里落下一滴墨。墨迹由几团大小不一的圆弧叠成不规则边缘，先迅速铺开，停一瞬，再慢慢收缩变淡直至消失；连续点击可叠加多层，新旧墨迹互相覆盖。扩散范围与存活时长都能调。",
    usage: "需要留痕、强调笔触感，或给点击加一点重量的场景。",
    structural: "feedback",
    interactions: ["press"],
    tags: ["ink", "blot", "press", "paper"],
    demoKind: "react",
    demoKey: "ink-drop",
    htmlDemo: null,
    props: [
      {
        name: "spread",
        type: "number",
        defaultValue: "55",
        description: "扩散范围，0 到 100。",
      },
      {
        name: "fade",
        type: "number",
        defaultValue: "55",
        description: "存活时长，0 到 100。",
      },
    ],
    controls: [
      {
        key: "spread",
        label: "扩散范围",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "一滴墨能铺多宽",
      },
      {
        key: "fade",
        label: "存活时长",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "墨迹停留多久",
      },
    ],
    prompt: `一张安静的白纸，点哪里就在哪里落下一滴墨。墨迹由几团大小不一的圆弧叠成不规则边缘，先迅速铺开，停一瞬，再慢慢收缩、变淡，最后只剩一点残影消失。

连续点击可以叠出很多层，新旧墨迹互相覆盖，叠在一起时中心更深、边缘更浅，像真的在纸上洇开。扩散范围调大，一滴墨铺得更宽；存活时长调长，墨迹停留更久。

适合需要留痕、强调笔触感、或给点击加一点重量的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 410,
  },
  {
    slug: "domino-chain",
    title: "Domino chain",
    summary: "点第一片，整排骨牌依次向右倒下，最后一片落定时整排回弹。",
    description:
      "一排薄片骨牌立在一条细线上，第一片底部有一颗小蓝点。点任意一片，骨牌从第一片开始依次向右倒下，每片带一点前倾惯性；最后一片落定时整排轻轻回弹一下。倒下期间再点会全部重新立起。倒下速度与片数都能调。",
    usage: "需要表达连锁、因果、一次性推进的场景。",
    structural: "feedback",
    interactions: ["press"],
    tags: ["domino", "chain", "press", "fall"],
    demoKind: "react",
    demoKey: "domino-chain",
    htmlDemo: null,
    props: [
      {
        name: "speed",
        type: "number",
        defaultValue: "55",
        description: "倒下速度，0 到 100；越大越快。",
      },
      {
        name: "count",
        type: "number",
        defaultValue: "10",
        description: "骨牌片数，6 到 14。",
      },
    ],
    controls: [
      {
        key: "speed",
        label: "倒下速度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "单片倒下的快慢",
      },
      {
        key: "count",
        label: "片数",
        type: "range",
        min: 6,
        max: 14,
        step: 1,
        defaultValue: 10,
        hint: "六到十四片",
      },
    ],
    prompt: `一排薄片骨牌立在一条细线上，第一片底部有一颗小蓝点。点任意一片，骨牌从第一片开始依次向右倒下，每片带着一点前倾的惯性；最后一片落定时，整排轻轻回弹一下。

倒下的快慢可以调，片数从六片到十四片变化；倒下期间再点会全部重新立起。每片的倒下角度略有差别，看起来更像真的骨牌。片数多时整条链更长，倒下像一波小浪；片数少时更干脆。

适合需要表达连锁、因果、一次性推进的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 420,
  },
  {
    slug: "spring-chain",
    title: "Spring chain",
    summary: "拖动末端圆点，整条链子像弹簧一样跟随、甩动，松手回弹。",
    description:
      "一条由圆点串成的链子，左端固定，右端是一颗略大的强调色圆点。按住末端拖来拖去，整条链子被拉扯、甩动，松手后晃几下回到水平静止；点附近的空白给它一个瞬时冲量，方向键也能推动末端。硬度与阻尼都能调。",
    usage: "表达连接、弹性、拖拽反馈，或给页面加一点手感的地方。",
    structural: "layout",
    interactions: ["drag"],
    tags: ["spring", "chain", "drag", "physics"],
    demoKind: "react",
    demoKey: "spring-chain",
    htmlDemo: null,
    props: [
      {
        name: "stiffness",
        type: "number",
        defaultValue: "55",
        description: "硬度，0 到 100；越大链子越紧、回弹越快。",
      },
      {
        name: "damping",
        type: "number",
        defaultValue: "55",
        description: "阻尼，0 到 100；越大余震越少。",
      },
    ],
    controls: [
      {
        key: "stiffness",
        label: "硬度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "链子绷紧与回弹的快慢",
      },
      {
        key: "damping",
        label: "阻尼",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "松手后余震持续多久",
      },
    ],
    prompt: `一条由圆点串起来的链子，左端固定在纸面上，右端是一颗略大的蓝色圆点。按住末端圆点拖来拖去，整条链子像弹簧一样被拉扯、甩动，松手后它会晃几下再回到水平静止。

点链子附近的空白，会给它一个瞬时的冲量，让它自己弹跳；按方向键也能推动末端。硬度调大，链子更紧、回弹更快；阻尼调大，余震更少、静得更利落。

适合表达连接、弹性、拖拽反馈或给页面加一点手感。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 430,
  },
];
