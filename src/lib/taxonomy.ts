import type { Category } from "./types";

/**
 * 分类字典。改这里就会改掉全站的导航、筛选与详情页标签。
 * 交互方式按「操作维度」划分，结构组件按「它是什么」划分。
 */

export const INTERACTIONS: Category[] = [
  { slug: "press", kind: "interaction", label: "点按", description: "按下即触发，用形变、填充或回弹回答这一下。", sortOrder: 10 },
  { slug: "drag", kind: "interaction", label: "拖拽", description: "按住不放地位移，松手前随时可以反悔。", sortOrder: 20 },
  { slug: "hover", kind: "interaction", label: "悬浮", description: "光标靠近就发生，离开后复原的轻交互。", sortOrder: 30 },
  { slug: "hold", kind: "interaction", label: "长按", description: "用时间成本换确认，按住到进度走满才生效。", sortOrder: 40 },
  { slug: "type", kind: "interaction", label: "输入", description: "随键入内容实时变化的反馈。", sortOrder: 50 },
  { slug: "swipe", kind: "interaction", label: "滑动", description: "横向或纵向甩动，一屏之内切换内容。", sortOrder: 60 },
  { slug: "scroll", kind: "interaction", label: "滚动", description: "随滚动位置推进的节奏与视差。", sortOrder: 70 },
  { slug: "select", kind: "interaction", label: "选择", description: "在若干选项里选定一个，并把状态说清楚。", sortOrder: 80 },
  { slug: "load", kind: "interaction", label: "加载", description: "把等待时间变成可以看的形状。", sortOrder: 90 },
];

export const STRUCTURALS: Category[] = [
  { slug: "button", kind: "structural", label: "按钮", description: "一次明确动作的入口。", sortOrder: 10 },
  { slug: "menu", kind: "structural", label: "菜单", description: "把次级动作收纳进一个入口。", sortOrder: 20 },
  { slug: "dialog", kind: "structural", label: "弹窗", description: "打断当前流程，要求先处理一件事。", sortOrder: 30 },
  { slug: "form", kind: "structural", label: "表单", description: "输入、校验与提交的完整路径。", sortOrder: 40 },
  { slug: "picker", kind: "structural", label: "选择器", description: "在有限选项里挑一个或多个。", sortOrder: 50 },
  { slug: "list", kind: "structural", label: "列表", description: "同构条目的排列、排序与逐条操作。", sortOrder: 60 },
  { slug: "nav", kind: "structural", label: "导航", description: "在页面与层级之间移动。", sortOrder: 70 },
  { slug: "card", kind: "structural", label: "卡片", description: "一块可被拿起、翻开、交换的信息载体。", sortOrder: 80 },
  { slug: "data", kind: "structural", label: "数据图表", description: "把数量关系变成一眼可读的形状。", sortOrder: 90 },
  { slug: "feedback", kind: "structural", label: "反馈提示", description: "结果、进度与异常的回话方式。", sortOrder: 100 },
  { slug: "icon", kind: "structural", label: "图标组", description: "成组出现、共享栅格与描边的符号。", sortOrder: 110 },
  { slug: "media", kind: "structural", label: "媒体", description: "图片、音视频与内容的呈现方式。", sortOrder: 120 },
  { slug: "meme", kind: "structural", label: "梗图", description: "用一张图说完一句话的互联网语法。", sortOrder: 130 },
  { slug: "layout", kind: "structural", label: "布局", description: "面板、分栏与空间分配。", sortOrder: 140 },
];

const ALL = [...STRUCTURALS, ...INTERACTIONS];

export function findCategory(slug: string): Category | undefined {
  return ALL.find((c) => c.slug === slug);
}

export function interactionLabel(slug: string): string {
  return findCategory(slug)?.label ?? slug;
}

export function structuralLabel(slug: string): string {
  return findCategory(slug)?.label ?? slug;
}
