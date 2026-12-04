import { CORE_BLOCKS, type SeedBlock } from "./core";
import { DEMO_BLOCKS } from "./demos";
import { BATCH_A_BLOCKS } from "./batch-a";
import { BATCH_B_BLOCKS } from "./batch-b";
import { BATCH_C_BLOCKS } from "./batch-c";
import { BATCH_D_BLOCKS } from "./batch-d";
import { BATCH_E_BLOCKS } from "./batch-e";
import { BATCH_F_BLOCKS } from "./batch-f";
import { BATCH_G_BLOCKS } from "./batch-g";
import { BATCH_H_BLOCKS } from "./batch-h";
import { BATCH_I_BLOCKS } from "./batch-i";
import { BATCH_J_BLOCKS } from "./batch-j";
import { BATCH_K_BLOCKS } from "./batch-k";
import { BATCH_L_BLOCKS } from "./batch-l";
import { BATCH_M_BLOCKS } from "./batch-m";
import { BATCH_N_BLOCKS } from "./batch-n";
import { BATCH_O_BLOCKS } from "./batch-o";
import { BATCH_P_BLOCKS } from "./batch-p";

/**
 * 种子条目：只在库里不存在同 slug 时插入，后台改过的条目不会被覆盖。
 * core.ts 放框架自带的样板条目；demos.ts / batch-* 放各交互组件自带的条目。
 */
export const SEED_BLOCKS: SeedBlock[] = [
  ...CORE_BLOCKS,
  ...DEMO_BLOCKS,
  ...BATCH_A_BLOCKS,
  ...BATCH_B_BLOCKS,
  ...BATCH_C_BLOCKS,
  ...BATCH_D_BLOCKS,
  ...BATCH_E_BLOCKS,
  ...BATCH_F_BLOCKS,
  ...BATCH_G_BLOCKS,
  ...BATCH_H_BLOCKS,
  ...BATCH_I_BLOCKS,
  ...BATCH_J_BLOCKS,
  ...BATCH_K_BLOCKS,
  ...BATCH_L_BLOCKS,
  ...BATCH_M_BLOCKS,
  ...BATCH_N_BLOCKS,
  ...BATCH_O_BLOCKS,
  ...BATCH_P_BLOCKS,
];

export type { SeedBlock };
