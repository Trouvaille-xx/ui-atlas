/**
 * UI Atlas — 数据模型
 *
 * 一条「条目」(Block) 就是图鉴里的一张卡：一个可交互的 UI/UX 效果，
 * 或一个结构组件（按钮 / 菜单 / 弹窗 / 图标组 / 梗图…）。
 *
 * 两种并行的归类方式：
 *  - structural   结构组件：它是什么（menu / dialog / button …）
 *  - interactions 交互方式：怎么操作它（press / drag / hover / hold …）
 * 一条条目只属于一个结构分类，但可以带多个交互方式。
 */

export type BlockStatus = "published" | "draft";

/** 现场 Demo 的来源：react = 代码仓库里的真实组件；html = 后台粘贴的 html/css/js。 */
export type DemoKind = "react" | "html";

export type CategoryKind = "structural" | "interaction";

export interface Category {
  slug: string;
  kind: CategoryKind;
  label: string;
  description: string;
  sortOrder: number;
}

export interface BlockProp {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export type ControlType = "range" | "select";

/** 详情页 Demo 下方可直接调的参数，和 props 一一对应。 */
export interface ControlDef {
  key: string;
  label: string;
  type: ControlType;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  defaultValue: string | number;
  /** 参数变化的可视化解释，一行以内。 */
  hint?: string;
}

export interface Block {
  id: string;
  slug: string;
  title: string;
  /** 一句话说明，出现在卡片与列表。 */
  summary: string;
  /** 详情页正文，2–4 句。 */
  description: string;
  /** 适用场景。 */
  usage: string;
  structural: string;
  interactions: string[];
  tags: string[];
  demoKind: DemoKind;
  demoKey: string | null;
  htmlDemo: string | null;
  props: BlockProp[];
  controls: ControlDef[];
  /** 可复制给 AI 的复现提示词。 */
  prompt: string;
  sourceCode: string | null;
  license: string;
  status: BlockStatus;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlockFilters {
  structural?: string;
  interaction?: string;
  tag?: string;
  q?: string;
  status?: BlockStatus | "all";
  featured?: boolean;
  limit?: number;
  offset?: number;
}

export interface BlockInput {
  slug?: string;
  title: string;
  summary?: string;
  description?: string;
  usage?: string;
  structural: string;
  interactions?: string[];
  tags?: string[];
  demoKind?: DemoKind;
  demoKey?: string | null;
  htmlDemo?: string | null;
  props?: BlockProp[];
  controls?: ControlDef[];
  prompt?: string;
  sourceCode?: string | null;
  license?: string;
  status?: BlockStatus;
  featured?: boolean;
  sortOrder?: number;
}
