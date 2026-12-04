import type { SeedBlock } from "./core";

/** 批次 M 的种子条目（zipper / bubble-wrap / pin-art / gear-train / pulley）。 */
export const BATCH_M_BLOCKS: SeedBlock[] = [
  {
    slug: "zipper",
    title: "Zipper",
    summary: "拖动拉链头，两排齿一格格咬合或分开，到头有停住反馈。",
    description:
      "一条竖着的拉链，两排交错的齿，中间是金属拉链头。按住往上拖，齿一格格咬合，咬到哪儿上面就合成一条；往下拖又逐格分开。拖到顶或到底会轻轻一弹停住。齿数与顺滑度可调。",
    usage: "需要表达开合、连接、封口或给页面加一点机械手感的场景。",
    structural: "form",
    interactions: ["drag"],
    tags: ["zipper", "teeth", "drag", "metal"],
    demoKind: "react",
    demoKey: "zipper",
    htmlDemo: null,
    props: [
      { name: "teeth", type: "number", defaultValue: "16", description: "齿数，8 到 24。" },
      { name: "stiff", type: "number", defaultValue: "55", description: "顺滑度，0 到 100。" },
    ],
    controls: [
      { key: "teeth", label: "齿数", type: "range", min: 8, max: 24, step: 1, defaultValue: 16, hint: "八到二十四齿" },
      { key: "stiff", label: "顺滑度", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "拖动的手感" },
    ],
    prompt: `一条竖着的拉链，两排交错的齿，中间是金属拉链头。按住往上拖，齿一格格咬合，咬到哪儿上面就合成一条；往下拖又逐格分开。拖到顶或到底会轻轻一弹停住。

齿数调多，咬合声更密、节奏更快；顺滑度调高，拉链头跟手更轻。金属头上有细槽，拖动时有一点点重量感，摸起来有金属感。合上以后两排齿严丝合缝，看不出接缝。

适合需要表达开合、连接、封口或给页面加一点机械手感的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 590,
  },
  {
    slug: "bubble-wrap",
    title: "Bubble wrap",
    summary: "点或拖过气泡膜，逐个按破，计数到 60% 可一键重铺。",
    description:
      "一片圆形气泡膜，点一下或拖过就按破一个。破掉的气泡收缩、留下环形褶皱并轻轻回弹；顶部显示还剩几个，破到六成后出现重铺按钮。列数与回弹可调。",
    usage: "解压式反馈、加载等待、需要让人停不下来点两下的场景。",
    structural: "feedback",
    interactions: ["press"],
    tags: ["bubble", "pop", "press", "relief"],
    demoKind: "react",
    demoKey: "bubble-wrap",
    htmlDemo: null,
    props: [
      { name: "cols", type: "number", defaultValue: "6", description: "列数，4 到 8。" },
      { name: "rebound", type: "number", defaultValue: "55", description: "回弹幅度，0 到 100。" },
    ],
    controls: [
      { key: "cols", label: "列数", type: "range", min: 4, max: 8, step: 1, defaultValue: 6, hint: "气泡膜的密度" },
      { key: "rebound", label: "回弹", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "按破时弹一下的幅度" },
    ],
    prompt: `一片圆形的气泡膜，点一下或拖过就按破一个。破掉的气泡收缩、留下环形褶皱并轻轻回弹；顶部显示还剩几个，破到六成后出现重铺按钮。

列数调多，气泡更小更密；回弹调大，按破时会先凹进去再弹一下。连续拖过一排可以听到一串连着的破泡感，点起来很解压。按破的气泡会留下浅浅的环形褶皱，摸起来像真的空壳。

适合解压式反馈、加载等待、需要让人停不下来点两下的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 600,
  },
  {
    slug: "pin-art",
    title: "Pin art",
    summary: "按住拖动，针板被顶出浮雕，松手后针缓缓回落。",
    description:
      "一块密集的细针板。按住拖动，按点周围的针被顶起来，形成凸起的图案；拖出一条轨迹，浮雕也跟着延伸。松手后针缓慢回落，点清除可立刻恢复平针板。密度与凸起深度可调。",
    usage: "探索式输入、物理感装饰、需要留下一次性痕迹的场景。",
    structural: "media",
    interactions: ["press", "drag"],
    tags: ["pins", "relief", "press", "drag"],
    demoKind: "react",
    demoKey: "pin-art",
    htmlDemo: null,
    props: [
      { name: "density", type: "number", defaultValue: "16", description: "针密度，10 到 24。" },
      { name: "depth", type: "number", defaultValue: "55", description: "凸起深度，0 到 100。" },
    ],
    controls: [
      { key: "density", label: "针密度", type: "range", min: 10, max: 24, step: 1, defaultValue: 16, hint: "十到二十四列" },
      { key: "depth", label: "凸起深度", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "针被顶起多高" },
    ],
    prompt: `一块密集的细针板。按住拖动，按点周围的针被顶起来，形成凸起的图案；拖出一条轨迹，浮雕也跟着延伸。松手后针缓慢回落，点清除可立刻恢复平针板。

密度调高，针更细更密，图案边缘更清楚；凸起深度调大，针被顶得更高，像真的压进一块针板。按下的地方会短暂留形，再一点点沉回去。按过的轨迹会保留一会儿，再慢慢沉下去。

适合探索式输入、物理感装饰、需要留下一次性痕迹的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 610,
  },
  {
    slug: "gear-train",
    title: "Gear train",
    summary: "三个大小不同的齿轮咬合，转一个其余按齿比反着转。",
    description:
      "三个大小不同的齿轮互相咬合。按住任意一个拖动，它会带着另外两个转，方向按咬合关系交替、速度按齿数比变化；松手后惯性转几圈再被阻尼停下。传动比与阻尼可调。",
    usage: "机械结构展示、可把玩的装饰件、需要表达联动关系的场景。",
    structural: "media",
    interactions: ["drag"],
    tags: ["gear", "mesh", "inertia", "drag"],
    demoKind: "react",
    demoKey: "gear-train",
    htmlDemo: null,
    props: [
      { name: "ratio", type: "number", defaultValue: "55", description: "传动比，0 到 100。" },
      { name: "friction", type: "number", defaultValue: "55", description: "阻尼，0 到 100。" },
    ],
    controls: [
      { key: "ratio", label: "传动比", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "小齿轮转得多快" },
      { key: "friction", label: "阻尼", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "松手后惯性多久停" },
    ],
    prompt: `三个大小不同的齿轮互相咬合。按住任意一个拖动，它会带着另外两个转，方向按咬合关系交替、速度按齿数比变化；松手后惯性转几圈再被阻尼停下。

传动比调大，小齿轮相对大齿轮转得更快；阻尼调大，松手后很快停稳，停得也干净。齿牙严格对齐，转动时边缘始终贴着，看不出滑动。三个齿轮始终咬着转，不会打滑。

适合机械结构展示、可把玩的装饰件、需要表达联动关系的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 620,
  },
  {
    slug: "pulley",
    title: "Pulley",
    summary: "下拉绳端提起重物，绳长守恒，松手重物落下回弹。",
    description:
      "一根绳绕过顶部滑轮，左端挂重物、右端是拉环。按住下拉，重物被提起、绳端同步下降，绳子总长不变；松手后重物带着惯性落下、在底部轻轻回弹再停住。重量与省力比可调。",
    usage: "物理教学、机械装置展示、需要表达省力与配重的场景。",
    structural: "layout",
    interactions: ["drag"],
    tags: ["pulley", "rope", "weight", "drag"],
    demoKind: "react",
    demoKey: "pulley",
    htmlDemo: null,
    props: [
      { name: "weight", type: "number", defaultValue: "55", description: "重物重量，0 到 100。" },
      { name: "ratio", type: "number", defaultValue: "55", description: "省力比，0 到 100。" },
    ],
    controls: [
      { key: "weight", label: "重物", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "越重落得越快" },
      { key: "ratio", label: "省力比", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "越大越省力" },
    ],
    prompt: `一根绳绕过顶部滑轮，左端挂着重物、右端是一个拉环。按住下拉，重物被提起、绳端同步下降，绳子总长不变；松手后重物带着惯性落下、在底部轻轻回弹再停住。

重量调大，重物落得更急；省力比调大，提起同样高度更省力、松手后落得稍慢。绳始终保持绷直，重物和拉环一上一下刚好互补。重物和拉环总是一上一下，绳子不会松。

适合物理教学、机械装置展示、需要表达省力与配重的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 630,
  },
];
