import type { SeedBlock } from "./core";

/** 批次 C 的种子条目（inline-edit / command-palette / wheel-picker）。 */
export const BATCH_C_BLOCKS: SeedBlock[] = [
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
