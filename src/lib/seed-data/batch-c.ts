import type { SeedBlock } from "./core";

/** 批次 C 的种子条目（inline-edit / command-palette / wheel-picker）。 */
export const BATCH_C_BLOCKS: SeedBlock[] = [
  {
    slug: "inline-edit",
    title: "Inline edit",
    summary: "点单元格就地改字，Enter 提交、Esc 取消，空值会被拦住并保留编辑。",
    description:
      "一张两列三行的小表格，左列负责人、右列状态。点任意一格，文字立刻变成输入框并整段选中，边线转为强调色；Enter 提交、Esc 回退原文、Tab 跳到下一格，点到别处也会自动保存。若把必填格清空再提交，格线转红并出现一句提示，编辑状态保留。提交成功后，表格下方短暂出现一行「负责人已保存」，随后淡出。",
    usage: "后台表格、任务清单这类需要就地改字段、不想中途跳页的场景。",
    structural: "form",
    interactions: ["type", "press"],
    tags: ["table", "inline", "edit", "form"],
    demoKind: "react",
    demoKey: "inline-edit",
    htmlDemo: null,
    props: [
      {
        name: "rows",
        type: "number",
        defaultValue: "3",
        description: "表格行数，2 到 4。",
      },
      {
        name: "strict",
        type: "number",
        defaultValue: "55",
        description: "校验强度，0 到 100；越大要求越多的列不能为空。",
      },
    ],
    controls: [
      {
        key: "rows",
        label: "行数",
        type: "range",
        min: 2,
        max: 4,
        step: 1,
        defaultValue: 3,
        hint: "两到四行，随时增减",
      },
      {
        key: "strict",
        label: "校验强度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 允许留空；60 以上两列都必填",
      },
    ],
    prompt: `一张两列的小表格，左边一列是负责人，右边一列是状态，三行内容安静地排着；表头是灰色小字，行与行之间只有一道细线。点任意一格，文字立刻变成输入框并整段选中，格子的边线变成强调色。

输入后按 Enter 提交，按 Esc 回到原文，用 Tab 跳到下一格继续改；点到别处也会自动保存。若把必填的那一格清空再提交，格线转成红色、下方出现一句提示，编辑状态保留。提交成功后，表格下面会短暂出现「负责人已保存」这样的一行小字，随后淡出。

行数可以在两到四行之间变，校验强度调高时会要求两列都不能为空。

适合后台表格、任务清单这类就地改字段、不想中途跳页的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 130,
  },
  {
    slug: "command-palette",
    title: "Command palette",
    summary: "输入即过滤的命令面板，上下键选中、Enter 执行，没命中给空状态。",
    description:
      "一条安静的白底输入条，右侧挂着一枚快捷键标记。点进去，下方展开浮起的命令面板：命令按「编辑 / 视图 / 文件」分组，每组一行灰色小标题，条目右侧标着快捷键。输入关键字列表立刻收窄，上下方向键移动、当前项浮出浅强调色，Enter 执行、Esc 收起；没有命中时只剩一句空状态。执行后底部短暂出现结果。",
    usage: "编辑器、后台工具这类命令多、希望用键盘快速触达的场景。",
    structural: "menu",
    interactions: ["type", "press"],
    tags: ["command", "palette", "search", "menu"],
    demoKind: "react",
    demoKey: "command-palette",
    htmlDemo: null,
    props: [
      {
        name: "items",
        type: "number",
        defaultValue: "6",
        description: "命令条数，4 到 8。",
      },
      {
        name: "fuzzy",
        type: "number",
        defaultValue: "55",
        description: "匹配宽松度，0 到 100；越高越容易命中。",
      },
    ],
    controls: [
      {
        key: "items",
        label: "命令条数",
        type: "range",
        min: 4,
        max: 8,
        step: 1,
        defaultValue: 6,
        hint: "四到八条，分组会随之增减",
      },
      {
        key: "fuzzy",
        label: "匹配宽松度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "低只认连续命中，高允许间隔命中",
      },
    ],
    prompt: `屏幕上方一条安静的白底输入条，右侧挂着一枚小小的快捷键标记。点进去，下方展开一块浮起的命令面板：命令按「编辑 / 视图 / 文件」分组，每组一行灰色小标题，组里是一条条浅灰文字和右侧的快捷键。

输入关键字，列表立刻收窄；上下方向键移动，当前一条浮出一层浅浅的强调色，Enter 执行，Esc 收起面板，没有命中时只剩一句「没有匹配的命令」。执行后面板底部短暂出现「已执行 · 撤销上一步」这样的结果。宽松度调低只认连续命中，调高则允许字与字之间隔着别的字。

适合编辑器、后台工具这类命令很多、希望用键盘快速触达的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 140,
  },
  {
    slug: "wheel-picker",
    title: "Wheel picker",
    summary: "竖向滚轮选择，拖动带惯性，松手吸附并把选中项居中放大。",
    description:
      "一枚竖向滚轮。中央是一条上下有细线的选中带，左右各点一颗强调色小点；带子里停着一个大号数字，上下两侧的数字依次变小、变淡，像一圈滚动的刻度盘。按住上下拖动，数字跟着手指滚动，拖得越快松手后惯性越大；松手后滚轮滑到最近一档，把那一档稳稳送到中央。点任意数字可直接滚过去，上下方向键一档一档地走。",
    usage: "时间、数量、金额这类需要快速滚动、又必须停准一档的选择。",
    structural: "picker",
    interactions: ["drag", "select"],
    tags: ["wheel", "picker", "drag", "hour"],
    demoKind: "react",
    demoKey: "wheel-picker",
    htmlDemo: null,
    props: [
      {
        name: "snap",
        type: "number",
        defaultValue: "55",
        description: "吸附强度，0 到 100；越大回正越快。",
      },
      {
        name: "visible",
        type: "number",
        defaultValue: "5",
        description: "可见档数，3 到 7。",
      },
    ],
    controls: [
      {
        key: "snap",
        label: "吸附强度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "调到 100 松手即锁，调到 0 慢慢滑过去",
      },
      {
        key: "visible",
        label: "可见档数",
        type: "range",
        min: 3,
        max: 7,
        step: 1,
        defaultValue: 5,
        hint: "三到七档，间距随之疏密",
      },
    ],
    prompt: `一枚竖向的小滚轮。中央是一条上下有细线的选中带，左右各点一颗强调色小点；带子里停着一个大号数字，上下两侧的数字依次变小、变淡，像一圈滚动的刻度盘。左上角一行小字标着 HOUR，右上角写着范围。

按住上下拖动，数字跟着手指滚动，拖得越快松手后惯性越大；松手后滚轮会滑到最近的一档，把那一档稳稳送到中央。吸附调强，回正又快又干脆；调弱，则慢慢滑过去。点任意一个数字，滚轮会直接滚到它；上下方向键也能一档一档地走，Home/End 直达两端。可见档数在三到七之间变化，间距随之疏密。

适合时间、数量、金额这类需要快速滚动又必须停准一档的选择。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 150,
  },
];
