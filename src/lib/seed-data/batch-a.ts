import type { SeedBlock } from "./core";

/** 批次 A 的种子条目（swipe-deck / ghost-type / radial-hold）。 */
export const BATCH_A_BLOCKS: SeedBlock[] = [
  {
    slug: "swipe-deck",
    title: "Swipe deck",
    summary: "一叠三张卡片，横向拖动跟手倾斜，松手过阈值就飞出，下一张补位。",
    description:
      "三张白卡片叠在一起，最上面一张端正压着下面两张，只露出底边。按住横向拖动时卡片跟手移动、朝拖动方向倾斜，下面两张也跟着错开一点；松手超过阈值就顺着方向飞出去并透明消失，下一张从后面补上来看，底部指示点跳到下一格；没拖够则弹回原位。左右方向键也能直接切页。",
    usage: "图片、推荐内容、卡片式问答这类一次只看一张、又希望快速切换的场景。",
    structural: "card",
    interactions: ["swipe", "press"],
    tags: ["swipe", "deck", "card", "gesture"],
    demoKind: "react",
    demoKey: "swipe-deck",
    htmlDemo: null,
    props: [
      {
        name: "threshold",
        type: "number",
        defaultValue: "55",
        description: "翻页阈值，0 到 100；越大需要拖得越远才飞出。",
      },
      {
        name: "tilt",
        type: "number",
        defaultValue: "55",
        description: "拖动时的侧倾幅度，0 到 100。",
      },
    ],
    controls: [
      {
        key: "threshold",
        label: "翻页阈值",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "映射为卡片宽度的 15%–45%，拖过才翻页",
      },
      {
        key: "tilt",
        label: "侧倾幅度",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "0 几乎不倾斜，100 倾斜最明显",
      },
    ],
    prompt: `一叠三张白卡片摞在浅银灰底上，最上面一张端正地压着下面两张，只露出底边；卡片左上角是小号序号，右上角一行英文小标，中间一个大标题，下面一句短注。底部并排三枚小圆点，当前一张是实心的强调色。

按住最上面的卡片横向拖动，卡片跟着手指走，并向拖动方向侧倾，下面两张也跟着轻轻错开；松手时如果拖过半张卡片宽度的三成，它就顺着方向滑出去、渐渐透明消失，下一张从后面补上来，圆点跳到下一格；没拖够则弹回原位。左右方向键也能直接翻页。

阈值调大需要拖得更远；倾斜调大，拖动时卡片侧得更明显。

适合图片、推荐内容、卡片式问答这类一次只看一张、需要快速切换的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 70,
  },
  {
    slug: "ghost-type",
    title: "Ghost type",
    summary: "输入时行内浮出浅灰补全，Tab 或右方向键接受，候选可以点选。",
    description:
      "一个白底细边框的输入框，里面预填了一个字。继续输入时，框内会跟出一段浅灰半透明文字，把可能的词补完；输入框下方是一排候选词，点一下就把整词填进去。按 Tab 或右方向键接受补全，补上的文字立刻变成正文；整词填完后，输入框下沿会亮起一道强调色细线。候选数量与补全出现的迟速都能调。",
    usage: "搜索框、标签输入、命令面板这类需要一边输入一边给建议的场景。",
    structural: "form",
    interactions: ["type"],
    tags: ["input", "autocomplete", "ghost", "typing"],
    demoKind: "react",
    demoKey: "ghost-type",
    htmlDemo: null,
    props: [
      {
        name: "suggest",
        type: "number",
        defaultValue: "3",
        description: "候选数量，2 到 4。",
      },
      {
        name: "delay",
        type: "number",
        defaultValue: "35",
        description: "补全出现的延迟，0 到 100；越大越从容。",
      },
    ],
    controls: [
      {
        key: "suggest",
        label: "候选数量",
        type: "range",
        min: 2,
        max: 4,
        step: 1,
        defaultValue: 3,
        hint: "输入框下方最多显示几个候选词",
      },
      {
        key: "delay",
        label: "补全延迟",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 35,
        hint: "停下后多久浮出浅灰补全",
      },
    ],
    prompt: `一个安静的白底输入框，细边框，里面预先填着一个字。继续输入时，字符右侧会慢慢浮出一段浅灰、半透明的文字，替你把词补完；停下越久它出现得越从容，快速打字时它会先让路，停手再跟上。输入框下方排着两到四枚候选胶囊，点一下就把整词填进去。

按 Tab 或右方向键接受补全，浅灰文字立刻变成正文；继续敲字，提示自动刷新；按 Esc 收起提示。整词填完后，输入框下沿会亮起一道强调色细线。

候选数量和补全出现的迟速都可以调。整体只有输入框、幽灵般的补全文和几枚候选，安静克制。

适合搜索框、标签输入、命令面板这类一边输入一边给建议的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 80,
  },
  {
    slug: "radial-hold",
    title: "Radial hold",
    summary: "长按弹出扇形菜单，滑到哪一格亮哪一格，松手确认并留下结果。",
    description:
      "画面中央一枚圆形按钮，外面一圈虚线圆环。按住约三分之一秒，按钮外展开一个圆形菜单：六个扇形格沿圆周排开，中心是一枚小圆牌。菜单展开后向外滑动，滑到哪个扇形它就亮起浅色、小圆牌显示它的名字；松手确认，画面留下「已选 · 分享」这样的结果。滑出圆环外侧则取消。用键盘长按空格也能展开、方向键换格、松开确认。",
    usage: "快捷操作、工具面板、画布上下文菜单这类不离开当前位置、快速选一项的场景。",
    structural: "menu",
    interactions: ["hold", "press"],
    tags: ["menu", "radial", "hold", "gesture"],
    demoKind: "react",
    demoKey: "radial-hold",
    htmlDemo: null,
    props: [
      {
        name: "radius",
        type: "number",
        defaultValue: "55",
        description: "菜单半径，0 到 100；越大越外扩。",
      },
      {
        name: "items",
        type: "number",
        defaultValue: "6",
        description: "扇形菜单项数量，4 到 6。",
      },
    ],
    controls: [
      {
        key: "radius",
        label: "菜单半径",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 55,
        hint: "控制扇形离中心多远",
      },
      {
        key: "items",
        label: "菜单项数",
        type: "range",
        min: 4,
        max: 6,
        step: 1,
        defaultValue: 6,
        hint: "四到六格，扇形随之分得更细",
      },
    ],
    prompt: `画面中央一枚圆按钮，外面套一圈虚线圆环，像一枚还没按下的开关。按住大约三分之一秒，按钮外围会展开一个圆形菜单：四到六个扇形格沿圆周均匀排开，扇形之间用极细的线分开，中心留一枚小圆牌。

菜单打开后，手指或光标从中心向外滑，滑进哪一格哪一格就覆上一层浅强调色，中心圆牌同时显示它的名字；松手即选中，画面上方留下「已选 · 分享」这样的结果。滑到圆环外面就取消，菜单直接收回。用键盘长按空格也能展开，方向键换格，松开空格确认。

半径调大菜单更外扩，格子越多扇形分得越细。整体只有近黑线条、浅银底和一点强调色。

适合快捷操作、工具面板这类不离开当前位置、就能快速选一项的场景。`,
    sourceCode: null,
    license: "MIT",
    status: "published",
    featured: false,
    sortOrder: 90,
  },
];
