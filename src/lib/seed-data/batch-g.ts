import type { SeedBlock } from "./core";

/** 批次 G 的种子条目（slingshot / scratch-reveal / drag-select / split-resize / swipe-actions）。 */
export const BATCH_G_BLOCKS: SeedBlock[] = [
  {
    slug: "slingshot",
    title: "Slingshot",
    summary: "按住皮兜向后拉，皮筋变细、虚线预告轨迹，松手小球飞出并反弹。",
    description:
      "一块浅色小场地，中间是弹弓支点，一颗蓝色小球停在皮兜上，两根皮筋连到两侧。按住小球向后拉，皮筋被拉长变细，小球跟着手指走，前方浮出一串由密到疏的虚线圆点预告落点；右上角实时显示力度与角度。松手后小球沿虚线弹出，撞到边界反弹减速，最后被收回支点。",
    usage: "小游戏、教学演示这类用一次拖拽同时表达力度与方向的场景。",
    structural: "feedback",
    interactions: ["drag"],
    tags: ["slingshot", "aim", "trajectory", "physics"],
    demoKind: "react",
    demoKey: "slingshot",
    htmlDemo: null,
    props: [
      {
        name: "power",
        type: "number",
        defaultValue: "55",
        description: "发射力度，0 到 100；越大飞得越远。",
      },
      {
        name: "trail",
        type: "number",
        defaultValue: "55",
        description: "轨迹密度，0 到 100；越大虚线点越多。",
      },
    ],
    controls: [
      {
        key: "power",
        label: "发射力度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "小球飞出的速度",
      },
      {
        key: "trail",
        label: "轨迹密度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "虚线圆点的数量",
      },
    ],
    prompt: `一块浅色的小场地，中间是弹弓的支点，一颗蓝色小球停在皮兜上，两根皮筋连到小球两侧。按住小球往后拉，皮筋被拉长、变细，小球跟着手指走，前方浮出一串由密到疏的虚线圆点，预告它会飞向哪里；右上角实时显示力度和角度。

松手后小球沿着虚线弹出去，撞到边界会反弹、越来越慢，最后停住并被收回支点；用方向键也能瞄准，空格发射，Esc 收回。力度调大，飞得更远；轨迹点数调多，虚线更密。

适合小游戏、教学演示这类需要用一次拖拽表达「力度 + 方向」的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 290,
  },
  {
    slug: "scratch-reveal",
    title: "Scratch reveal",
    summary: "拖动刮开银灰覆盖层，露出兑奖文字，刮过阈值自动全部揭开。",
    description:
      "一块银灰色刮刮卡，表面有细密斜纹，下面藏着兑奖券。按住拖动，经过的地方被擦掉并露出下面的字；右下角实时显示已刮开百分比，旁边有重置按钮。刮开面积超过阈值时，剩下覆盖层整片淡出把内容全部亮出来。笔刷大小与自动揭开阈值都可调。",
    usage: "抽奖、优惠券、隐藏信息这类用一点摩擦感制造期待的场景。",
    structural: "media",
    interactions: ["drag"],
    tags: ["scratch", "reveal", "coupon", "mask"],
    demoKind: "react",
    demoKey: "scratch-reveal",
    htmlDemo: null,
    props: [
      {
        name: "brush",
        type: "number",
        defaultValue: "55",
        description: "笔刷大小，0 到 100。",
      },
      {
        name: "auto",
        type: "number",
        defaultValue: "50",
        description: "自动揭开阈值，0 到 100；默认约 45%。",
      },
    ],
    controls: [
      {
        key: "brush",
        label: "笔刷大小",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "一次擦掉的面积",
      },
      {
        key: "auto",
        label: "自动揭开",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 50,
        hint: "刮开多少百分比后整片淡出",
      },
    ],
    prompt: `一块银灰色刮刮卡，表面有细密的斜纹，下面藏着一张兑奖券：上面写着「恭喜」「你抽中了」「一张空白页」。按住手指在卡面上拖动，经过的地方被擦掉，露出下面的字；右下角实时显示已刮开的百分比，旁边有「重置」按钮。

刮开的面积超过四成时，剩下的覆盖层会整片淡出，把内容全部亮出来；重新点重置，银灰卡面又完整盖上。笔刷调大，一次擦掉的面积更大；自动阈值调低，更容易触发全揭开。

适合抽奖、优惠券、隐藏信息这类用一点摩擦感来制造期待的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 300,
  },
  {
    slug: "drag-select",
    title: "Drag select",
    summary: "在空白处拖出选框圈住方块，松开保持选择，点空白或 Esc 清空。",
    description:
      "一块布满小方块的画布，方块带灰色底和一条短横线，编号藏在角落。在空白处按下并拖出半透明蓝框，被框住的方块立刻亮成浅蓝底、描上蓝边；松开后保持选中，底部显示已选数量。点空白或按 Esc 取消全部，方向键移动一枚虚线光标，空格加减光标所在方块。",
    usage: "文件管理、设计画布、批量操作这类需要一次圈中多个目标的场景。",
    structural: "layout",
    interactions: ["drag"],
    tags: ["marquee", "select", "canvas", "multi"],
    demoKind: "react",
    demoKey: "drag-select",
    htmlDemo: null,
    props: [
      {
        name: "cols",
        type: "number",
        defaultValue: "5",
        description: "列数，4 到 8。",
      },
      {
        name: "rows",
        type: "number",
        defaultValue: "3",
        description: "行数，3 到 5。",
      },
    ],
    controls: [
      {
        key: "cols",
        label: "列数",
        type: "range",
        min: 4,
        max: 8,
        step: 1,
        defaultValue: 5,
        hint: "四到八列",
      },
      {
        key: "rows",
        label: "行数",
        type: "range",
        min: 3,
        max: 5,
        step: 1,
        defaultValue: 3,
        hint: "三到五行",
      },
    ],
    prompt: `一块布满小方块的画布，方块带着灰色底和一条短短的横线，编号藏在角落。在空白处按下并拖出一个半透明蓝色选框，被框住的方块立刻亮成浅蓝底、描上蓝边；松开后它们保持选中，底部显示已选数量。

点一下空白会取消全部选择，按 Esc 也能清空；用方向键移动一枚虚线光标，空格把光标所在方块加入或移出选择。列数和行数可以调，画布随之重新排布。

适合文件管理、设计画布、批量操作这类需要一次圈中多个目标的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 310,
  },
  {
    slug: "split-resize",
    title: "Split resize",
    summary: "拖动分隔条调整两栏宽度，带最小宽度与回弹，双击复位五五开。",
    description:
      "一块左右分栏面板，左边是导航列表、右边是详情块，中间一条细线嵌着竖向握把。按住握把左右拖动，两栏宽度随之变化、内容重新排布；拖到接近边缘时被软墙挡住，再用力也只挪一点。松手时面板轻轻晃一下落回限制范围，双击握把回到五五开，方向键也能微调。",
    usage: "工作台、编辑器这类左右两栏需要按内容临时分配宽度的布局。",
    structural: "layout",
    interactions: ["drag"],
    tags: ["split", "resize", "divider", "spring"],
    demoKind: "react",
    demoKey: "split-resize",
    htmlDemo: null,
    props: [
      {
        name: "min",
        type: "number",
        defaultValue: "55",
        description: "最小占比限制，0 到 100；越大两栏越难压窄。",
      },
      {
        name: "spring",
        type: "number",
        defaultValue: "55",
        description: "回弹幅度，0 到 100。",
      },
    ],
    controls: [
      {
        key: "min",
        label: "最小占比",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "控制两栏能被压到多窄",
      },
      {
        key: "spring",
        label: "回弹",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "松手时晃动的幅度",
      },
    ],
    prompt: `一块左右分栏的面板：左边是导航列表，右边是详情块，中间一条细线，线中央嵌着一枚小小的竖向握把。按住握把左右拖动，两栏宽度跟着变化，文字与列表随宽度重新排布；拖到接近边缘时会被一道看不见的软墙挡住，再用力也只挪一点点。

松手时面板轻轻晃一下落回限制范围内，像被弹簧收住；双击握把回到五五开。用键盘方向键也能一点点调，Home/End 推到两端。最小占比调大，两栏都更难被压窄；回弹调大，晃动更明显。

适合工作台、编辑器这类左右两栏需要按内容临时分配宽度的布局。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 320,
  },
  {
    slug: "swipe-actions",
    title: "Swipe actions",
    summary: "列表行左滑吸出编辑与删除操作，同一时间只允许一行展开。",
    description:
      "一列任务行，左边标题、右边时间。按住某行正文向左滑，滑过阈值后右侧吸出编辑与删除两个按钮并固定展开；向右滑动收回，滑不够则弹回原位。同一时间只会有一行展开，新的展开会把上一行合上。底部短暂显示刚才点了哪个操作，键盘也能用方向键展开与收回。",
    usage: "任务清单、邮件列表这类需要快速处理单行、又不想常驻按钮的场景。",
    structural: "list",
    interactions: ["swipe"],
    tags: ["swipe", "actions", "list", "gesture"],
    demoKind: "react",
    demoKey: "swipe-actions",
    htmlDemo: null,
    props: [
      {
        name: "threshold",
        type: "number",
        defaultValue: "55",
        description: "展开阈值，0 到 100；越大需要滑得越远。",
      },
      {
        name: "width",
        type: "number",
        defaultValue: "55",
        description: "操作区宽度，0 到 100。",
      },
    ],
    controls: [
      {
        key: "threshold",
        label: "展开阈值",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "滑多远才固定展开",
      },
      {
        key: "width",
        label: "操作区宽度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "右侧按钮占整行多宽",
      },
    ],
    prompt: `一列任务行，每行左边是标题、右边是时间。用手指按住某一行的正文向左滑，滑过一半左右，右侧会吸出「编辑 / 删除」两个按钮，松手后固定展开；向右滑动收回；滑得不够就弹回原位。同一时间只会有一行展开，新的展开会把上一行合上。

底部一行会短暂显示刚才点了哪个操作。用键盘也能在行上按左方向键展开、右方向键或 Esc 收回，操作按钮可以 Tab 到。阈值调高需要滑得更远，宽度调大操作区更宽。

适合任务清单、邮件列表这类需要快速处理单行、又不想常驻按钮的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 330,
  },
];
