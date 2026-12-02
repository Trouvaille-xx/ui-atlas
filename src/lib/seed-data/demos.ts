import type { SeedBlock } from "./core";

/**
 * 各交互 Demo 自带的图鉴条目。新增组件时：
 * 1. 在 src/blocks/<key>.tsx 写组件，并在 manifest.ts / registry.tsx 注册；
 * 2. 在这里追加一条记录，slug 与组件目录保持一致。
 */
export const DEMO_BLOCKS: SeedBlock[] = [
  {
    slug: "elastic-slider",
    title: "Elastic slider",
    summary: "拖动时轨道被拉长、拇指带惯性，松手回弹到最近的刻度。",
    description:
      "一条横向刻度滑杆。按住拖动时，拇指总比光标慢半拍，强调色填充被拉伸变厚；松手后按张力回弹到最近的十分位，数值全程实时显示。方向键、PageUp/PageDown、Home/End 都能调，焦点态有明确描边。张力调到 0 接近直接跟手，调到 100 会明显拖尾再回弹。",
    usage: "音量、亮度、预算区间这类需要连续调节、又希望手感有弹性的设置项。",
    structural: "picker",
    interactions: ["drag", "select"],
    tags: ["slider", "elastic", "spring", "drag"],
    demoKind: "react",
    demoKey: "elastic-slider",
    htmlDemo: null,
    props: [
      {
        name: "tension",
        type: "number",
        defaultValue: "55",
        description: "张力，0 到 100；越大跟随越慢、拉伸与回弹越明显。",
      },
    ],
    controls: [
      {
        key: "tension",
        label: "张力",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 = 几乎跟手，100 = 明显拖尾后回弹",
      },
    ],
    prompt: `一条水平刻度滑杆。左上角一枚大号数字显示当前值，右侧一行小字标出范围；下方细轨道上等距排着刻度，一段强调色从起点填充到当前值，末端是一枚圆点。

按住圆点拖动，它总比手指慢半拍，填充被拉长，圆点沿拖动方向微微拉长，像被抻开的橡皮筋；左上角数字实时变化。松手后它滑向最近的刻度，越过一点再轻轻弹回。键盘也能一格一格地调，焦点态有清晰描边。

张力调小几乎跟手；调大则跟随变慢、拉伸明显、回弹更久。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: true,
    sortOrder: 30,
  },
  {
    slug: "jelly-tabs",
    title: "Jelly tabs",
    summary: "切换标签时，指示块先被挤扁，再带着惯性弹到目标位置。",
    description:
      "四枚等宽胶囊标签组成的分段导航。点按目标标签时，强调色指示块先在原地横向挤压、略微倾斜，再朝新位置弹出并回弹到正形，选中文字同时反白。Tab 键进入后左右方向键就能换页，面板序号与标题同步更新。",
    usage: "筛选视图、内容分区这类只有三到五个并列选项、切换频繁的导航栏。",
    structural: "nav",
    interactions: ["press", "select"],
    tags: ["tabs", "jelly", "indicator", "nav"],
    demoKind: "react",
    demoKey: "jelly-tabs",
    htmlDemo: null,
    props: [
      {
        name: "squash",
        type: "number",
        defaultValue: "55",
        description: "指示块被挤扁的幅度，0 到 100。",
      },
      {
        name: "inertia",
        type: "number",
        defaultValue: "60",
        description: "位移与回弹的惯性，0 到 100；越大拖尾越长。",
      },
    ],
    controls: [
      {
        key: "squash",
        label: "挤压",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 = 不变形，100 = 压到约三分之二宽",
      },
      {
        key: "inertia",
        label: "惯性",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 60,
        hint: "控制指示块位移时长与回弹幅度",
      },
    ],
    prompt: `一排四枚等宽标签，装在细边框的胶囊容器里。当前标签背后压着一块强调色圆角指示块，文字反白，其余是灰字；下方一条细线，左侧大号标题显示当前页，右侧是「01 / 04」这样的序号。

点另一枚标签时，指示块先在原地被横向挤扁、边缘轻微倾斜，再带着惯性滑向新位置，宽度一边展开一边轻轻过冲，最后弹回正形；被按下的标签自身缩一下，下方标题同步换掉。

挤压调大，变形更夸张；惯性调大，滑行与回弹的时间更长。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 40,
  },
  {
    slug: "hover-dock",
    title: "Hover dock",
    summary: "光标靠近时图标按距离放大、邻居跟着隆起，触屏点按即选中。",
    description:
      "一排线条图标组成的图标坞。光标在坞上移动时，每个图标根据与光标的水平距离平滑放大并向上浮起，越近越大、邻居顺势跟涨，离开即回落。触屏没有悬浮，直接点按选中，当前项下方亮起强调色圆点。图标线条粗细一致、转角圆润、没有填充。",
    usage: "编辑器工具栏、设计工具底栏这类图标密集、需要快速定位的入口组。",
    structural: "icon",
    interactions: ["hover", "press"],
    tags: ["dock", "magnify", "icons", "toolbar"],
    demoKind: "react",
    demoKey: "hover-dock",
    htmlDemo: null,
    props: [
      {
        name: "reach",
        type: "number",
        defaultValue: "55",
        description: "感应半径，0 到 100；越大受光标影响的图标越多。",
      },
      {
        name: "growth",
        type: "number",
        defaultValue: "60",
        description: "最大放大量，0 到 100。",
      },
    ],
    controls: [
      {
        key: "reach",
        label: "感应半径",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "靠近多少距离开始放大",
      },
      {
        key: "growth",
        label: "放大量",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 60,
        hint: "光标正下方的图标最多放大的比例",
      },
    ],
    prompt: `一排六枚细线图标卧在细边框的胶囊托盘里，线宽一致、转角圆润、没有填充；托盘上方一行小字显示当前关注的图标名。

光标在托盘上移动时，离光标最近的图标先变大、向上浮起，左右邻居跟着微微隆起，越远越安静，像被放大镜照到；光标离开，图标依次落回。触屏没有悬浮，点按即选中，当前项变强调色并在下方亮一颗小圆点；键盘移动时同样会抬起并给出描边。

感应范围调大，受影响的图标更多；放大量调大，最近的图标隆起更夸张。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 50,
  },
  {
    slug: "morph-loader",
    title: "Morph loader",
    summary: "圆、方、三角与星形之间连续变形的加载指示，速度与形状数量可调。",
    description:
      "一枚安静的加载图形，外圈是细线圆环与缓慢自转的点状环，中央的强调色形状在圆、方、三角、五瓣星之间连续过渡，中心不动，观感像一块被慢慢揉捏的橡皮。速度与参与循环的形状数量都可以实时调。",
    usage: "页面骨架加载、异步任务等待这类停留时间短、又需要降低焦躁感的场景。",
    structural: "feedback",
    interactions: ["load"],
    tags: ["loader", "morph", "svg", "waiting"],
    demoKind: "react",
    demoKey: "morph-loader",
    htmlDemo: null,
    props: [
      {
        name: "speed",
        type: "number",
        defaultValue: "55",
        description: "变形速度，0 到 100；越大每次变形越快。",
      },
      {
        name: "shapes",
        type: "number",
        defaultValue: "3",
        description: "参与循环的形状数量，2 到 4。",
      },
    ],
    controls: [
      {
        key: "speed",
        label: "速度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "单次变形约 1050ms 到 400ms",
      },
      {
        key: "shapes",
        label: "形状数量",
        type: "range",
        min: 2,
        max: 4,
        step: 1,
        defaultValue: 3,
        hint: "圆 → 方 → 三角 → 星形，依次加入循环",
      },
    ],
    prompt: `一枚安静的加载图形：中央一块实心强调色形状，外圈一道很细的圆环，环上站着一圈小圆点，缓缓自转。

中央形状在圆、方、三角、星形之间连续变化：先鼓成圆，再收出四个角，接着压成三边，最后撑开五个尖角，循环往复；变形时中心不动，轮廓像一块被慢慢揉捏的橡皮。每变完一次停一小会儿，让人看清当前形状。

速度调快节奏轻快，调慢像在深呼吸；形状数量可在两到四个之间选择，决定这一轮包含哪些外形。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 60,
  },
];
