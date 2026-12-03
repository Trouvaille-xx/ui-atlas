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
    slug: "pull-refresh",
    title: "Pull refresh",
    summary: "列表顶部下拉：箭头随深度旋转、内容被橡皮筋拉伸，过阈值进入刷新。",
    description:
      "一块圆角列表面板，顶部是收件箱标题与一枚圆形徽章。从顶部往下拉，列表整体下移并被拉长一点，像橡皮筋；徽章里的箭头随拉动深度转成朝上，徽章边缘渐渐亮成强调色。拉过阈值松手，列表停住、徽章变成转圈，片刻后弹回原位；没拉够则直接回弹取消。",
    usage: "收件箱、动态流这类需要手动刷新、又希望动作有分量感的列表。",
    structural: "feedback",
    interactions: ["drag"],
    tags: ["pull", "refresh", "rubber", "list"],
    demoKind: "react",
    demoKey: "pull-refresh",
    htmlDemo: null,
    props: [
      {
        name: "threshold",
        type: "number",
        defaultValue: "55",
        description: "触发阈值，0 到 100；越大需要拉得越深。",
      },
      {
        name: "tension",
        type: "number",
        defaultValue: "55",
        description: "橡皮筋绷紧程度，0 到 100；越大越难拉、回弹越干脆。",
      },
    ],
    controls: [
      {
        key: "threshold",
        label: "触发阈值",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "下拉多深才进入刷新",
      },
      {
        key: "tension",
        label: "橡皮筋张力",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 = 松垮易拉，100 = 绷得很紧",
      },
    ],
    prompt: `一块圆角列表面板，第一行是收件箱标题，中间一枚圆形徽章里藏着一个箭头。从面板顶部往下拉，列表整体跟着下移并被拉长一点，像橡皮筋；徽章里的箭头随着拉得越深转得越多，徽章边缘渐渐亮成蓝色。

拉过一半左右松手，列表停住，徽章里的箭头变成转圈，片刻后列表弹回原位；没拉够就松手，列表直接弹回去，什么也不发生。拉得越猛，回弹越慢；绷得越紧，越难拉长。

适合收件箱、动态流这类需要手动刷新、又希望动作有分量感的列表。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 200,
  },
  {
    slug: "scrub-timeline",
    title: "Scrub timeline",
    summary: "拖动游标擦洗画面，太阳、山形与柱子随帧变化，松手吸附到最近一帧。",
    description:
      "一块自绘的画面预览：蓝色太阳、山形、几根柱子和一条地平线。下方时间轴等距排着四到八个刻度，圆形游标停在当前帧。按住游标左右拖动，太阳升起、山形压低、柱子长高，画面随手指连续变化；松手时游标滑到最近刻度，画面同步收拢到那一帧。键盘左右键逐帧微调，Home/End 直达首尾。",
    usage: "动画预览、封面选帧、参数回放这类需要擦洗画面并精确停在一帧的场景。",
    structural: "data",
    interactions: ["drag", "select"],
    tags: ["timeline", "scrub", "frame", "scrubber"],
    demoKind: "react",
    demoKey: "scrub-timeline",
    htmlDemo: null,
    props: [
      {
        name: "frames",
        type: "number",
        defaultValue: "5",
        description: "帧数，4 到 8。",
      },
      {
        name: "snap",
        type: "number",
        defaultValue: "55",
        description: "吸附强度，0 到 100；越大松手后越快锁定。",
      },
    ],
    controls: [
      {
        key: "frames",
        label: "帧数",
        type: "range",
        min: 4,
        max: 8,
        step: 1,
        defaultValue: 5,
        hint: "四到八帧，刻度随之增减",
      },
      {
        key: "snap",
        label: "吸附强度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 = 慢慢滑到位，100 = 迅速锁帧",
      },
    ],
    prompt: `一块安静的画面预览：一轮蓝色太阳、一道山形、几根小柱子。下方是一条两端对齐的时间轴，轴上有四到八个刻度，每个刻度下写着序号，一枚圆形游标停在当前帧。

按住游标左右拖动，太阳升起、山形压低、柱子长高，画面随手指连续变化；松手时游标滑到最近的刻度，画面也一起收拢到那一帧。左右方向键逐帧微调，Home/End 直接到首尾。吸附调强，松手后很快锁住；调弱，游标会慢慢晃到位。

适合动画预览、封面选帧、设置回放这类需要擦洗画面并精确停在一帧的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 210,
  },
  {
    slug: "rubber-band-scroll",
    title: "Rubber band scroll",
    summary: "内部滚动越界时整块内容被拉伸、松手回弹，细滚动条跟着走。",
    description:
      "一个内部的纵向列表，右侧贴着一条很细的滚动条。上下拖动或滚轮滚动，列表在框内滑动、滚动条随之移动；滚到顶端后继续往下拽，整列内容被拉长并拽出边界，像一根橡皮筋，松手弹回；滚到底端继续推也一样。韧性控制回弹快慢与拉伸幅度，超滚控制越界时多容易被拉出去。",
    usage: "面板里的长列表、弹层里的滚动区这类需要独立滚动、又想保留手感的地方。",
    structural: "list",
    interactions: ["scroll"],
    tags: ["scroll", "rubber", "overscroll", "list"],
    demoKind: "react",
    demoKey: "rubber-band-scroll",
    htmlDemo: null,
    props: [
      {
        name: "elasticity",
        type: "number",
        defaultValue: "55",
        description: "回弹韧性，0 到 100；越大回弹越慢、拉伸越夸张。",
      },
      {
        name: "overscroll",
        type: "number",
        defaultValue: "55",
        description: "超滚程度，0 到 100；越大越容易拉出边界。",
      },
    ],
    controls: [
      {
        key: "elasticity",
        label: "韧性",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "回弹速度与拉伸幅度",
      },
      {
        key: "overscroll",
        label: "超滚",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "越界时能拉出去多远",
      },
    ],
    prompt: `一个内部的纵向列表，右侧贴着一条很细的滚动条。上下拖动或滚动滚轮，列表在框里滑动，滚动条随之移动；滚到最顶端后继续往下拽，整列内容会被拉长一点、慢慢被拽出边界，像一根橡皮筋，松手后弹回顶部；滚到底端继续往下推，内容同样被压出边界再弹回。

韧性调大，回弹更慢、拉伸更夸张；超滚调大，越界时更容易拉出去。滚动只发生在框内，页面本身不会跟着走。

适合面板里的长列表、弹层里的滚动区这类需要独立滚动、又想保留一点手感的地方。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 220,
  },
  {
    slug: "card-flip",
    title: "Card flip",
    summary: "卡片可点按或拖动翻面，拖过一半自动翻完，正反两面内容不同。",
    description:
      "一张白卡片，正面是序号、大标题与一句短注。点一下，卡片绕竖轴翻到背面，露出三条带序号的小抄；再点翻回来。按住左右拖动时卡片跟着手的角度转，拖过阈值松手就自动翻完，没拖够则弹回原来那一面，两面的内容不会互相穿透。透视强度与翻面阈值都能调。",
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

按住卡片左右拖动，它会跟着手的角度转，拖过一半左右松手就自动翻完，没拖够则弹回原来的那一面。透视调大，翻转更有纵深；阈值调高，需要拖得更远才翻面。

彻底转过去之后，卡片背面变成近黑色，三条要点用白字排开，高级一点。

适合单词卡、产品卡、笔记卡这类想藏一点信息、又希望翻开有仪式感的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 230,
  },
];
