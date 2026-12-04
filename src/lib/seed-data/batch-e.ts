import type { SeedBlock } from "./core";

/** 批次 E 的种子条目（magnetic-button / pull-refresh / scrub-timeline / rubber-band-scroll / card-flip）。 */
export const BATCH_E_BLOCKS: SeedBlock[] = [
  {
    slug: "magnetic-button",
    title: "Magnetic button",
    summary: "按钮被光标吸近：靠近时朝光标偏移并放大，按下压扁再弹回。",
    description:
      "画面正中一枚白色胶囊按钮。光标进入感应范围后，按钮朝光标方向轻轻偏移，越近偏移越多、同时微微放大，背后浮出一层很淡的强调色光晕；光标绕到哪边它就偏向哪边，离开时晃一晃回正。按住时整枚按钮先压扁，松开再带一点过冲弹回原形。吸引力与按钮尺寸都能调。",
    usage: "需要强调主动作、又想让光标靠近时就有回应的按钮位置。",
    structural: "button",
    interactions: ["press", "hover"],
    tags: ["magnetic", "button", "hover", "spring"],
    demoKind: "react",
    demoKey: "magnetic-button",
    htmlDemo: null,
    props: [
      {
        name: "attraction",
        type: "number",
        defaultValue: "55",
        description: "吸引力，0 到 100；越大感应范围越远、偏移越明显。",
      },
      {
        name: "size",
        type: "number",
        defaultValue: "55",
        description: "按钮尺寸，0 到 100。",
      },
    ],
    controls: [
      {
        key: "attraction",
        label: "吸引力",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 几乎不动，100 吸得很远",
      },
      {
        key: "size",
        label: "尺寸",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "控制按钮的宽与高",
      },
    ],
    prompt: `画面正中一枚白色胶囊按钮，字旁边有一个小蓝点。光标一靠近，按钮就开始朝光标方向轻轻挪动，越近挪得越多，同时微微放大，背后浮出一团很淡的蓝色光晕；光标绕到哪边，它就偏向哪边，像被磁铁吸住。光标离开，按钮晃一晃回到原位，光晕也收掉。

按住时整枚按钮先压扁一点，松开再弹回原形，回弹带一点过冲。尺寸调大，按钮更宽更厚；吸引力调大，感应范围更远、偏移更明显。用手指点按时不需要悬停，按压的形变一样会发生。

适合需要强调主动作、又想让光标靠近时已经有回应的按钮位置。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 190,
  },
  {
    slug: "card-flip",
    title: "Card flip",
    summary: "卡片可点按或拖动翻面，拖过一半自动翻完，落定后还会惯性摇两下。",
    description:
      "一张白卡片，正面是序号、大标题与一句短注。点一下，卡片绕竖轴翻到背面，露出三条带序号的小抄；再点翻回来。按住左右拖动时卡片跟着手的角度转，拖过阈值松手就自动翻完，没拖够则弹回原来那一面，两面的内容不会互相穿透。翻转落定后，卡片会朝一侧轻微摇一下再慢慢摆正，像被按住又松开的纸片。透视强度与翻面阈值都能调。",
    usage: "单词卡、产品卡、笔记卡这类想藏一点信息、又希望翻开有仪式感的场景。",
    structural: "card",
    interactions: ["press", "drag"],
    tags: ["flip", "3d", "card", "toggle"],
    demoKind: "react",
    demoKey: "card-flip",
    htmlDemo: null,
    props: [
      {
        name: "depth",
        type: "number",
        defaultValue: "55",
        description: "透视强度，0 到 100；越大翻转越有纵深。",
      },
      {
        name: "threshold",
        type: "number",
        defaultValue: "55",
        description: "翻面阈值，0 到 100；越大需要拖得更远。",
      },
    ],
    controls: [
      {
        key: "depth",
        label: "透视强度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 接近平面翻转，100 纵深最强",
      },
      {
        key: "threshold",
        label: "翻面阈值",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "拖过多远才自动翻完",
      },
    ],
    prompt: `一张白卡片，正面写着序号和一个大标题，下方一句短注。点一下，卡片绕竖轴翻到背面，露出三条带序号的小抄；再点一下翻回来。卡片转动时两面的内容不会互相穿透，正反分明。

按住卡片左右拖动，它会跟着手的角度转，拖过一半左右松手就自动翻完，没拖够则弹回原来的那一面。翻到位之后卡片还会朝一侧轻轻摇一下，幅度越来越小，最后停正。

透视调大，翻转更有纵深；阈值调高，需要拖得更远才翻面。翻过去之后，背面变成近黑色，三条要点用白字排开。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 230,
  },
];
