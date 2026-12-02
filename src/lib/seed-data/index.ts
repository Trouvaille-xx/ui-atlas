import { CORE_BLOCKS, type SeedBlock } from "./core";
import { DEMO_BLOCKS } from "./demos";

/**
 * 种子条目：只在库里不存在同 slug 时插入，后台改过的条目不会被覆盖。
 * core.ts 放框架自带的样板条目；demos.ts 放各交互组件自带的条目。
 */
export const SEED_BLOCKS: SeedBlock[] = [...CORE_BLOCKS, ...DEMO_BLOCKS];

export type { SeedBlock };
