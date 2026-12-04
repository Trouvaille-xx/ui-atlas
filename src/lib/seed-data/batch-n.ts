import type { SeedBlock } from "./core";

/** 批次 N 的种子条目（balance-scale / cloth-drape / balloon-inflate / cork-pop / door-hinge）。 */
export const BATCH_N_BLOCKS: SeedBlock[] = [
  {
    slug: "balance-scale",
    title: "Balance scale",
    summary: "把砝码拖到左右托盘，横梁按重量差倾斜，平衡时高亮。",
    description:
      "一架小天平，横梁两端各挂一个托盘，底部散着几枚砝码。把砝码拖到左或右托盘，横梁按两边重量差倾斜、带阻尼地摆几下停住；两边相等时回到水平并高亮。拖回砝码可取下。阻尼与平衡容差可调。",
    usage: "需要表达重量、比较、平衡或资源配平的场景。",
    structural: "data",
    interactions: ["drag"],
    tags: ["balance", "weights", "drag", "physics"],
    demoKind: "react",
    demoKey: "balance-scale",
    htmlDemo: null,
    props: [
      { name: "damping", type: "number", defaultValue: "55", description: "摆动阻尼，0 到 100。" },
      { name: "tolerance", type: "number", defaultValue: "55", description: "平衡容差，0 到 100。" },
    ],
    controls: [
      { key: "damping", label: "摆动阻尼", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "晃几下停住" },
      { key: "tolerance", label: "平衡容差", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "差多少仍算平衡" },
    ],
    prompt: `一架小天平，横梁两端各挂一个托盘，底部散着几枚砝码。把砝码拖到左或右托盘，横梁按两边重量差倾斜、带阻尼地摆几下停住；两边相等时回到水平并高亮。拖回砝码可取下。

阻尼调大，摆动更快停下；平衡容差调大，重量差一点也算平衡。托盘会始终口朝上，砝码落在盘里会轻轻压一下。横梁停稳后，托盘会回到口朝上的位置。

适合需要表达重量、比较、平衡或资源配平的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 640,
  },
  {
    slug: "cloth-drape",
    title: "Cloth drape",
    summary: "拖动布上的点拉起褶皱，松手布料自然垂坠回摆。",
    description:
      "一块从横杆垂下的布，用细网格表示经纬。拖动布上任意一点会拉起褶皱，周围的点跟着被牵动；松手后布料自然垂坠、轻轻摆动回原位。点按会留下一个浅浅的凹陷。硬度与阻尼可调。",
    usage: "布料、织物、柔性材料的物理展示，或需要表达轻柔回弹的场景。",
    structural: "media",
    interactions: ["drag"],
    tags: ["cloth", "mesh", "drape", "drag"],
    demoKind: "react",
    demoKey: "cloth-drape",
    htmlDemo: null,
    props: [
      { name: "stiff", type: "number", defaultValue: "55", description: "布的硬度，0 到 100。" },
      { name: "damp", type: "number", defaultValue: "55", description: "阻尼，0 到 100。" },
    ],
    controls: [
      { key: "stiff", label: "硬度", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "布绷得紧不紧" },
      { key: "damp", label: "阻尼", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "晃几下停住" },
    ],
    prompt: `一块从横杆垂下的布，用细网格表示经纬。拖动布上任意一点会拉起褶皱，周围的点跟着被牵动；松手后布料自然垂坠、轻轻摆动回原位。点按会留下一个浅浅的凹陷。

硬度调大，布更挺、拉起时周围被带动的范围更小；阻尼调大，回弹的余摆更少。布边始终挂在横杆上，不会滑落。布面的经纬线会跟着一起弯曲。

适合布料、织物、柔性材料的物理展示，或需要表达轻柔回弹的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 650,
  },
  {
    slug: "balloon-inflate",
    title: "Balloon inflate",
    summary: "按住气嘴充气，气球变大变淡，超出容量后炸开。",
    description:
      "一只半瘪的气球。按住不放，气从气嘴打进去，气球慢慢变大、颜色变淡、表面浮出高光；超过容量后啪地炸开，碎屑散开，随后重新出现一只小气球。松手停止充气，气球缓缓回缩。充气速度与爆炸阈值可调。",
    usage: "需要表达压力、容量、临界点，或给一个操作加一点紧张感与释放感的场景。",
    structural: "feedback",
    interactions: ["hold"],
    tags: ["balloon", "inflate", "hold", "burst"],
    demoKind: "react",
    demoKey: "balloon-inflate",
    htmlDemo: null,
    props: [
      { name: "rate", type: "number", defaultValue: "55", description: "充气速度，0 到 100。" },
      { name: "limit", type: "number", defaultValue: "55", description: "爆炸阈值，0 到 100。" },
    ],
    controls: [
      { key: "rate", label: "充气速度", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "打气打得多快" },
      { key: "limit", label: "爆炸阈值", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "多大时炸" },
    ],
    prompt: `一只半瘪的气球。按住不放，气从气嘴打进去，气球慢慢变大、颜色变淡、表面浮出高光；超过容量后啪地炸开，碎屑散开，随后重新出现一只小气球。松手停止充气，气球缓缓回缩。

充气速度调大，气球胀得更快；爆炸阈值调小，没充多少就会炸。快到临界时球面绷得很紧，炸开的一瞬间有细小的碎片向四周飞出去。

适合需要表达压力、容量、临界点，或给一个操作加一点紧张感与释放感的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 660,
  },
  {
    slug: "cork-pop",
    title: "Cork pop",
    summary: "向上拔瓶塞，阻力渐大，临界点啵地弹出并冒雾。",
    description:
      "一只装着深色液体的瓶子。按住瓶塞向上拔，越往上阻力越大，瓶口会细微抖动；到临界点时啵地弹出、冒出一小团雾，随后瓶塞自动插回。阻力与雾气量可调。",
    usage: "需要表达开瓶、揭晓、临界释放，或给一次操作加期待的仪式感场景。",
    structural: "card",
    interactions: ["drag"],
    tags: ["cork", "bottle", "pop", "drag"],
    demoKind: "react",
    demoKey: "cork-pop",
    htmlDemo: null,
    props: [
      { name: "grip", type: "number", defaultValue: "55", description: "阻力，0 到 100。" },
      { name: "fizz", type: "number", defaultValue: "55", description: "雾气量，0 到 100。" },
    ],
    controls: [
      { key: "grip", label: "阻力", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "拔塞要多用力" },
      { key: "fizz", label: "雾气量", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "弹出时雾有多少" },
    ],
    prompt: `一只装着深色液体的瓶子。按住瓶塞向上拔，越往上阻力越大，瓶口会细微抖动；到临界点时啵地弹出、冒出一小团雾，随后瓶塞自动插回。

阻力调大，要拔得更高才会弹开；雾气量调大，弹出时那团白雾更浓。没拔到临界就松手，瓶塞会慢慢滑回去。拔的时候瓶子会轻轻发抖，像随时要弹出来，手指能感到那点阻力。

适合需要表达开瓶、揭晓、临界释放，或给一次操作加期待的仪式感场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 670,
  },
  {
    slug: "door-hinge",
    title: "Door hinge",
    summary: "拖动门板开合，门后有房间，松手小幅回摆，双击关门。",
    description:
      "一扇装在门框里的门，门后是一间小房间。拖动门板控制开角，开过九十度也能停在任意角度；松手后门会小幅回摆几下再停住，双击可关门。阻尼与最大开角可调。",
    usage: "需要表达进入、揭示、空间转换，或给内容切换加一个空间动作的场景。",
    structural: "layout",
    interactions: ["drag"],
    tags: ["door", "hinge", "open", "drag"],
    demoKind: "react",
    demoKey: "door-hinge",
    htmlDemo: null,
    props: [
      { name: "damp", type: "number", defaultValue: "55", description: "阻尼，0 到 100。" },
      { name: "limit", type: "number", defaultValue: "55", description: "最大开角，0 到 100。" },
    ],
    controls: [
      { key: "damp", label: "阻尼", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "松手后回摆几下" },
      { key: "limit", label: "最大开角", type: "range", min: 0, max: 100, step: 1, defaultValue: 55, hint: "最多能开多大" },
    ],
    prompt: `一扇装在门框里的门，门后是一间小房间。拖动门板控制开角，开过九十度也能停在任意角度；松手后门会小幅回摆几下再停住，双击可关门。

阻尼调大，松手后回摆更少、停得更干脆；最大开角调大，门能开得更靠墙。门板绕左侧铰链转，门后的房间随着门扇打开逐渐露出来。门轴在一侧，开合时门板会有轻微的透视变化。

适合需要表达进入、揭示、空间转换，或给内容切换加一个空间动作的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 680,
  },
];
